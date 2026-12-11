<script setup>
import { ref, onMounted } from "vue";
import { listProfiles, setRole } from "../../lib/api";
import { state as auth, isAdmin } from "../../stores/auth";
import { notify, notifyError, confirmDialog } from "../../components/admin/ui";

const rows = ref([]);
const loading = ref(true);

async function load() {
  loading.value = true;
  try {
    rows.value = await listProfiles();
  } catch (e) {
    notifyError(e);
  } finally {
    loading.value = false;
  }
}

async function change(row, role) {
  if (role === row.role) return;
  const ok = await confirmDialog({
    title: `Change role to ${role}?`,
    body:
      role === "admin"
        ? `${row.email} will be able to manage users and delete data.`
        : `${row.email} will become ${role === "editor" ? "able to edit content but not manage users" : "read-only"}.`,
    label: "Change role",
  });
  if (!ok) return;
  try {
    await setRole(row.email, role);
    row.role = role;
    notify(`${row.email} is now ${role}.`);
  } catch (e) {
    notifyError(e);
  }
}

onMounted(load);

const roleBadge = (r) => (r === "admin" ? "danger" : r === "editor" ? "primary" : "muted");
</script>

<template>
  <div>
    <div class="a-page-head">
      <div>
        <h1>Team &amp; access</h1>
        <p>Roles are enforced by Postgres row-level security — not just by this UI.</p>
      </div>
      <div class="a-actions">
        <button class="a-btn" @click="load"><i class="fa-solid fa-rotate"></i> Refresh</button>
      </div>
    </div>

    <div class="a-alert info" style="margin-bottom: 1rem">
      <i class="fa-solid fa-circle-info"></i>
      <div>
        <b>How to add a teammate:</b> create their account in Supabase → Authentication → Users (or let them use
        “Forgot password” after you create it), then set their role here. <b>Admin</b> can manage users and delete
        data; <b>Editor</b> can publish content and handle leads; <b>Viewer</b> has read-only access to the dashboard.
      </div>
    </div>

    <div class="a-card">
      <div class="a-table-wrap">
        <table class="a-table">
          <thead>
            <tr><th>Member</th><th>Role</th><th>Last sign-in</th><th>Joined</th><th>Change role</th></tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>
                <b>{{ row.full_name || row.email }}</b>
                <div class="a-small a-muted">{{ row.email }}</div>
              </td>
              <td>
                <span class="a-badge" :class="roleBadge(row.role)">{{ row.role }}</span>
                <span v-if="row.id === auth.user?.id" class="a-badge muted" style="margin-left: 0.3rem">you</span>
              </td>
              <td class="a-small a-muted">{{ row.last_login_at ? new Date(row.last_login_at).toLocaleString() : "never" }}</td>
              <td class="a-small a-muted">{{ new Date(row.created_at).toLocaleDateString() }}</td>
              <td>
                <select
                  class="a-select"
                  style="width: auto"
                  :value="row.role"
                  :disabled="!isAdmin || row.id === auth.user?.id"
                  @change="change(row, $event.target.value)"
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
              </td>
            </tr>
            <tr v-if="!rows.length && !loading">
              <td colspan="5"><div class="a-empty"><i class="fa-solid fa-users"></i>No profiles yet — run the schema and seed first.</div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
