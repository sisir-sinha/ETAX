<script setup>
import { ref, onMounted } from "vue";
import { listAudit } from "../../lib/api";
import { notifyError } from "../../components/admin/ui";
import { downloadCsv } from "../../lib/csv";

const rows = ref([]);
const loading = ref(true);

async function load() {
  loading.value = true;
  try {
    rows.value = await listAudit({ limit: 200 });
  } catch (e) {
    notifyError(e);
  } finally {
    loading.value = false;
  }
}

function csv() {
  downloadCsv(
    `etax-audit-${new Date().toISOString().slice(0, 10)}.csv`,
    [["time", "actor", "action", "entity", "entity_id", "detail"], ...rows.value.map((r) => [r.created_at, r.actor_email, r.action, r.entity, r.entity_id, JSON.stringify(r.detail)])]
  );
}

const icon = (action) =>
  action.startsWith("content.")
    ? "fa-solid fa-file-pen"
    : action.startsWith("lead.")
    ? "fa-solid fa-inbox"
    : action.startsWith("role.")
    ? "fa-solid fa-user-shield"
    : action.startsWith("media.")
    ? "fa-regular fa-image"
    : "fa-solid fa-clock-rotate-left";

onMounted(load);
</script>

<template>
  <div>
    <div class="a-page-head">
      <div>
        <h1>Activity log</h1>
        <p>An append-only trail of every dashboard change, for compliance and troubleshooting.</p>
      </div>
      <div class="a-actions">
        <button class="a-btn" @click="csv"><i class="fa-solid fa-download"></i> Export</button>
        <button class="a-btn" @click="load"><i class="fa-solid fa-rotate"></i> Refresh</button>
      </div>
    </div>

    <div class="a-card">
      <div v-if="loading" class="a-card-body"><div class="a-skel" style="height: 140px"></div></div>
      <div v-else class="a-table-wrap">
        <table class="a-table">
          <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Entity</th><th>Detail</th></tr></thead>
          <tbody>
            <tr v-for="r in rows" :key="r.id">
              <td class="a-small a-muted" style="white-space: nowrap">{{ new Date(r.created_at).toLocaleString() }}</td>
              <td class="a-small">{{ r.actor_email || "—" }}</td>
              <td>
                <span class="a-badge muted"><i :class="icon(r.action)"></i> {{ r.action }}</span>
              </td>
              <td class="a-small">{{ r.entity }}<span v-if="r.entity_id" class="a-muted"> · {{ String(r.entity_id).slice(0, 8) }}</span></td>
              <td class="a-small a-muted a-truncate">{{ JSON.stringify(r.detail) }}</td>
            </tr>
            <tr v-if="!rows.length">
              <td colspan="5"><div class="a-empty"><i class="fa-solid fa-clock-rotate-left"></i>No activity recorded yet.</div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
