<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { listLeads, updateLead, deleteLead } from "../../lib/api";
import { notify, notifyError, confirmDialog } from "../../components/admin/ui";
import { downloadCsv } from "../../lib/csv";

const rows = ref([]);
const count = ref(0);
const loading = ref(true);
const status = ref("all");
const kind = ref("all");
const search = ref("");
const page = ref(0);
const PAGE = 20;
const active = ref(null);
const noteDraft = ref("");

const totalPages = computed(() => Math.max(1, Math.ceil(count.value / PAGE)));

async function load() {
  loading.value = true;
  try {
    const res = await listLeads({
      status: status.value,
      kind: kind.value,
      search: search.value.trim() || undefined,
      from: page.value * PAGE,
      to: page.value * PAGE + PAGE - 1,
    });
    rows.value = res.rows;
    count.value = res.count;
  } catch (e) {
    notifyError(e);
  } finally {
    loading.value = false;
  }
}

watch([status, kind, page], load);
let t;
watch(search, () => {
  clearTimeout(t);
  t = setTimeout(() => {
    page.value = 0;
    load();
  }, 300);
});
onMounted(load);

function open(row) {
  active.value = { ...row };
  noteDraft.value = row.notes || "";
}

async function save(patch) {
  try {
    const updated = await updateLead(active.value.id, patch);
    active.value = { ...updated };
    Object.assign(rows.value.find((r) => r.id === updated.id) || {}, updated);
    notify("Lead updated.");
  } catch (e) {
    notifyError(e);
  }
}

async function remove(row) {
  const ok = await confirmDialog({
    title: "Delete lead?",
    body: "This enquiry will be permanently deleted.",
    danger: true,
    label: "Delete",
  });
  if (!ok) return;
  try {
    await deleteLead(row.id);
    active.value = null;
    notify("Deleted.", "info");
    await load();
  } catch (e) {
    notifyError(e);
  }
}

function exportCsv() {
  downloadCsv(
    `etax-leads-${new Date().toISOString().slice(0, 10)}.csv`,
    [
      ["received", "kind", "status", "name", "email", "phone", "service", "subject", "message", "notes"],
      ...rows.value.map((r) => [
        r.created_at,
        r.kind,
        r.status,
        r.name,
        r.email,
        r.phone,
        r.service,
        r.subject,
        r.message,
        r.notes,
      ]),
    ]
  );
}

const statusBadge = (s) => (s === "new" ? "primary" : s === "won" ? "ok" : s === "spam" ? "danger" : s === "closed" ? "muted" : "info");
const when = (d) => new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
</script>

<template>
  <div>
    <div class="a-page-head">
      <div>
        <h1>Leads &amp; enquiries</h1>
        <p>Every quote request, call-back, contact message and newsletter sign-up.</p>
      </div>
      <div class="a-actions">
        <button class="a-btn" @click="exportCsv"><i class="fa-solid fa-download"></i> Export page</button>
        <button class="a-btn" @click="load"><i class="fa-solid fa-rotate"></i> Refresh</button>
      </div>
    </div>

    <div class="a-card">
      <div class="a-toolbar">
        <div class="a-search">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input v-model="search" class="a-input" placeholder="Search name, e-mail, phone…" />
        </div>
        <select v-model="kind" class="a-select">
          <option value="all">All types</option>
          <option value="quote">Quote</option>
          <option value="callback">Call-back</option>
          <option value="contact">Contact</option>
          <option value="subscriber">Subscriber</option>
        </select>
        <select v-model="status" class="a-select">
          <option value="all">All statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
          <option value="won">Won</option>
          <option value="closed">Closed</option>
          <option value="spam">Spam</option>
        </select>
        <span class="a-small a-muted" style="margin-left: auto">{{ count }} total</span>
      </div>

      <div v-if="loading" class="a-card-body"><div class="a-skel" style="height: 140px"></div></div>

      <div v-else class="a-table-wrap">
        <table class="a-table">
          <thead>
            <tr><th>Person</th><th>Type</th><th>Interest</th><th>Status</th><th>Received</th><th></th></tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>
                <b>{{ row.name || "—" }}</b>
                <div class="a-small a-muted">{{ row.email || row.phone || "—" }}</div>
              </td>
              <td><span class="a-badge muted">{{ row.kind }}</span></td>
              <td class="a-truncate">{{ row.service || row.subject || row.message || "—" }}</td>
              <td><span class="a-badge" :class="statusBadge(row.status)">{{ row.status }}</span></td>
              <td class="a-small a-muted">{{ when(row.created_at) }}</td>
              <td style="text-align: right"><button class="a-btn sm" @click="open(row)"><i class="fa-solid fa-eye"></i> Open</button></td>
            </tr>
            <tr v-if="!rows.length">
              <td colspan="6"><div class="a-empty"><i class="fa-regular fa-inbox"></i>No enquiries match these filters.</div></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="a-pager">
        <span>Page {{ page + 1 }} of {{ totalPages }}</span>
        <div style="display: flex; gap: 0.4rem">
          <button class="a-btn sm" :disabled="page === 0" @click="page--">Prev</button>
          <button class="a-btn sm" :disabled="page + 1 >= totalPages" @click="page++">Next</button>
        </div>
      </div>
    </div>

    <!-- detail -->
    <div v-if="active" class="a-modal">
      <div class="a-modal-scrim" @click="active = null"></div>
      <div class="a-modal-card">
        <div class="a-modal-head">
          <div>
            <h3>{{ active.name || "Enquiry" }}</h3>
            <span class="a-badge" :class="statusBadge(active.status)">{{ active.status }}</span>
          </div>
          <button class="a-btn ghost sm" @click="active = null"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="a-modal-body">
          <dl class="a-kv" style="margin-bottom: 1rem">
            <dt>Type</dt><dd style="text-transform: capitalize">{{ active.kind }}</dd>
            <dt>E-mail</dt><dd><a v-if="active.email" :href="`mailto:${active.email}`" style="color: var(--a-primary)">{{ active.email }}</a><span v-else>—</span></dd>
            <dt>Phone</dt><dd><a v-if="active.phone" :href="`tel:${active.phone}`" style="color: var(--a-primary)">{{ active.phone }}</a><span v-else>—</span></dd>
            <dt>Service</dt><dd>{{ active.service || "—" }}</dd>
            <dt>Subject</dt><dd>{{ active.subject || "—" }}</dd>
            <dt>Received</dt><dd>{{ when(active.created_at) }}</dd>
            <dt>Page</dt><dd>{{ active.source_path || "—" }}</dd>
          </dl>
          <div class="a-field">
            <label>Message</label>
            <div class="a-card" style="padding: 0.8rem; background: var(--a-surface-2); box-shadow: none">
              <p class="a-small" style="white-space: pre-wrap">{{ active.message || "No message provided." }}</p>
            </div>
          </div>
          <div class="a-form-grid">
            <div class="a-field">
              <label>Status</label>
              <select class="a-select" :value="active.status" @change="save({ status: $event.target.value })">
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="won">Won</option>
                <option value="closed">Closed</option>
                <option value="spam">Spam</option>
              </select>
            </div>
            <div class="a-field">
              <label>Internal notes</label>
              <textarea v-model="noteDraft" class="a-textarea" rows="2" placeholder="Call summary, next steps…"></textarea>
            </div>
          </div>
        </div>
        <div class="a-modal-foot">
          <button class="a-btn danger" style="margin-right: auto" @click="remove(active)"><i class="fa-solid fa-trash"></i></button>
          <button class="a-btn" @click="active = null">Close</button>
          <button class="a-btn primary" @click="save({ notes: noteDraft })"><i class="fa-solid fa-floppy-disk"></i> Save note</button>
        </div>
      </div>
    </div>
  </div>
</template>
