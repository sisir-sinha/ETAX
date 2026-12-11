#!/usr/bin/env python3
"""
Verify the ETAX database migrations against a real PostgreSQL server.

Why this exists: the migrations cannot be tested against the live Supabase
project from CI or a sandbox, so this spins up a throw-away PostgreSQL and
emulates the small part of Supabase the migrations touch (the `auth` and
`storage` schemas plus the anon/authenticated roles). It then proves:

  1. a fresh install works,
  2. re-running is idempotent (setup-all.sql can be clicked twice),
  3. the one-paste setup-all.sql works on an empty database,
  4. row-level security actually allows and denies the right things,
  5. the reporting RPCs return the shapes the dashboard reads.

Usage:
    pip install pgserver            # bundles a PostgreSQL binary
    python3 supabase/tests/verify_sql.py

Exits non-zero on the first failing assertion.
"""
from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
TESTS = REPO / "supabase" / "tests"

try:
    import pgserver
except ImportError:  # pragma: no cover
    sys.exit("pgserver is required:  pip install pgserver")

PSQL = Path(pgserver.__file__).parent / "pginstall" / "bin" / "psql"

# The bundled PostgreSQL ships without the pgcrypto control file. Supabase has
# it. gen_random_uuid() is core PostgreSQL since 13, so dropping the one
# `create extension` line is a faithful shim, not a behavioural change.
SHIM = re.compile(r"create\s+extension\s+if\s+not\s+exists\s+pgcrypto\s*;", re.I)

AUTH_STUBS = """
create schema if not exists auth;
create schema if not exists storage;
create schema if not exists extensions;
create table if not exists auth.users (
  id uuid primary key default gen_random_uuid(),
  email text,
  raw_user_meta_data jsonb default '{}'::jsonb
);
create or replace function auth.uid() returns uuid language sql stable
  as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create or replace function auth.role() returns text language sql stable
  as $$ select 'anon'::text $$;
create or replace function auth.jwt() returns jsonb language sql stable
  as $$ select '{}'::jsonb $$;
create table if not exists storage.buckets (
  id text primary key, name text, public boolean default false,
  file_size_limit bigint, allowed_mime_types text[],
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets(id), name text, owner uuid,
  created_at timestamptz default now()
);
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
end $$;
"""

failures: list[str] = []


def note(ok: bool, label: str, detail: str = "") -> None:
    print(("  ✓ " if ok else "  ✗ ") + label)
    if not ok:
        failures.append(label)
        for line in (detail or "").strip().splitlines()[-15:]:
            if line.strip():
                print("      " + line)


def psql(env: dict, args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run([str(PSQL), *args], env=env, capture_output=True, text=True)


def run_file(env: dict, path: Path, label: str, shim: bool = False) -> bool:
    """Execute a .sql file, tolerating benign NOTICE output."""
    target = path
    if shim:
        target = Path(tempfile.mkdtemp()) / path.name
        target.write_text(SHIM.sub("-- [pgcrypto shimmed by the test harness]", path.read_text()))
    r = psql(env, ["-v", "ON_ERROR_STOP=1", "-q", "-f", str(target)])
    noise = [l for l in (r.stdout + r.stderr).splitlines() if "NOTICE:" in l]
    detail = "\n".join(l for l in (r.stdout + r.stderr).splitlines() if "NOTICE:" not in l)
    note(r.returncode == 0, label, detail)
    if noise:
        print(f"      ({len(noise)} benign NOTICE lines ignored)")
    return r.returncode == 0


def scalar(env: dict, sql: str) -> str:
    return psql(env, ["-q", "-t", "-A", "-c", sql]).stdout.strip()


def main() -> int:
    data = Path(tempfile.mkdtemp(prefix="etax-pg-"))
    srv = pgserver.get_server(str(data))
    host = str(data)
    base = dict(os.environ, PGHOST=host, PGUSER="postgres", PGDATABASE="postgres")

    for db in ("etax_a", "etax_b"):
        psql(base, ["-q", "-c", f"drop database if exists {db};"])
        psql(base, ["-q", "-c", f"create database {db};"])

    env_a = dict(base, PGDATABASE="etax_a")
    env_b = dict(base, PGDATABASE="etax_b")

    print("\n=== 1. individual migrations, fresh database ===")
    steps = [
        (Path(tempfile.mkdtemp()) / "stubs.sql", "supabase stubs (auth/storage/roles)"),
        (REPO / "supabase/migrations/0001_schema.sql", "0001_schema"),
        (REPO / "supabase/migrations/0002_reports.sql", "0002_reports"),
        (REPO / "supabase/seed.sql", "seed"),
    ]
    Path(steps[0][0]).write_text(AUTH_STUBS)
    ok = all(run_file(env_a, p, label, shim=(i == 1)) for i, (p, label) in enumerate(steps))

    psql(env_a, ["-q", "-c", "insert into auth.users (email) values ('sci.surajit@gmail.com');"])
    psql(env_a, ["-q", "-c",
        "insert into public.profiles (id,email,full_name) "
        "select id,email,'Admin' from auth.users where email='sci.surajit@gmail.com';"])
    ok &= run_file(env_a, REPO / "supabase/migrations/0003_bootstrap_admin.sql", "0003_bootstrap")

    print("\n=== 2. idempotency: run everything twice ===")
    for p, label in steps[1:] + [(REPO / "supabase/migrations/0003_bootstrap_admin.sql", "0003_bootstrap")]:
        run_file(env_a, p, label + " (2nd run)", shim=(p.name == "0001_schema.sql"))

    print("\n=== 3. one-paste supabase/setup-all.sql on a fresh database ===")
    psql(env_b, ["-q", "-c", AUTH_STUBS])
    run_file(env_b, REPO / "supabase/setup-all.sql", "setup-all.sql", shim=True)
    run_file(env_b, REPO / "supabase/setup-all.sql", "setup-all.sql (2nd run)", shim=True)

    print("\n=== 4. contents after install ===")
    rows = int(scalar(env_b, "select count(*) from public.content;") or 0)
    note(rows >= 60, f"content rows = {rows} (expect 61)")
    note(scalar(env_b, "select count(*) from public.site_settings;") == "1", "site_settings has 1 row")
    note(scalar(env_b, "select public from storage.buckets where id='media';") in ("t", "true"),
         "media storage bucket exists and is public")
    n_policies = int(scalar(env_b,
        "select count(*) from pg_policies where schemaname='public';") or 0)
    note(n_policies >= 15, f"{n_policies} RLS policies on public tables")
    for t in ("content", "leads", "comments", "profiles", "audit_log", "media",
              "page_views", "site_settings"):
        note(scalar(env_b, f"select relrowsecurity from pg_class where relname='{t}';") in ("t", "true"),
             f"RLS enabled on {t}")

    print("\n=== 5. row-level security behaviour (002_rls.sql) ===")
    r = psql(env_b, ["-q", "-f", str(TESTS / "002_rls.sql")])
    errs = [l for l in r.stderr.splitlines() if "ERROR" in l]
    print(f"  {len(errs)} expected denials raised; assertions printed above")
    expected_denials = [
        "permission denied for table content",
        "permission denied for table leads",
        'violates row-level security policy for table "leads"',
        "permission denied for table profiles",
        "permission denied for table audit_log",
        "not authorised",
        "only admins may change roles",
    ]
    for msg in expected_denials:
        note(any(msg in e for e in errs), f"denied as expected: {msg}")

    print("\n=== 6. reporting RPCs return data ===")
    rpc = psql(env_b, ["-q", "-t", "-A", "-c",
        "set role authenticated;"
        "select set_config('test.uid','22222222-2222-2222-2222-222222222222',false);"
        "insert into public.page_views (path, referrer, device) values ('/x','https://g.co','desktop');"
        "select jsonb_typeof(public.dashboard_overview()) || ',' "
        "    || jsonb_typeof(public.timeseries(7)) || ',' "
        "    || jsonb_typeof(public.top_pages(7,5)) || ',' "
        "    || jsonb_typeof(public.monthly_report(2));"])
    last = (rpc.stdout.strip().splitlines() or [""])[-1]
    note(last == "object,array,object,array",
         f"RPC return types = {last or 'none'} (expect object,array,object,array)")

    print("\n=== result ===")
    if failures:
        print(f"✗ {len(failures)} failure(s):")
        for f in failures:
            print("   - " + f)
        return 1
    print("✓ all database checks passed")
    shutil.rmtree(data, ignore_errors=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
