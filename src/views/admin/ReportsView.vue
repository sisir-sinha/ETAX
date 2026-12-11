<script setup>
import { ref, computed, onMounted } from "vue";
import { reportLeads, fetchMonthly } from "../../lib/api";
import BarChart from "../../components/admin/BarChart.vue";
import { notifyError } from "../../components/admin/ui";
import { downloadCsv, printSection } from "../../lib/csv";

const reportEl = ref(null);
const loading = ref(true);
const rows = ref([]);
const monthly = ref([]);
const from = ref(isoDaysAgo(30));
const to = ref(new Date().toISOString().slice(0, 10));
const status = ref("all");

function isoDaysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

async function run() {
  loading.value = true;
  try {
    const [leads, months] = await Promise.all([
      reportLeads({ from: new Date(from.value).toISOString(), to: new Date(to.value + "T23:59:59").toISOString(), status: status.value }),
      fetchMonthly(12),
    ]);
    rows.value = leads;
    monthly.value = months;
  } catch (e) {
    notifyError(e);
  } finally {
    loading.value = false;
  }
}

const byKind = computed(() => {
  const m = {};
  rows.value.forEach((r) => (m[r.kind] = (m[r.kind] || 0) + 1));
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
});

const byStatus = computed(() => {
  const m = {};
  rows.value.forEach((r) => (m[r.status] = (m[r.status] || 0) + 1));
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
});

const byDay = computed(() => {
  const m = {};
  rows.value.forEach((r) => {
    const d = r.created_at.slice(0, 10);
    m[d] = (m[d] || 0) + 1;
  });
  return Object.keys(m).sort().map((d) => ({ label: d.slice(5), values: [m[d]] }));
});

const monthlyData = computed(() => monthly.value.map((m) => ({ label: m.month, values: [m.leads, m.won] })));

const conversion = computed(() => {
  const won = rows.value.filter((r) => r.status === "won").length;
  return rows.value.length ? ((won / rows.value.length) * 100).toFixed(1) : "0.0";
});

function csv() {
  downloadCsv(
    `etax-lead-report-${from.value}_${to.value}.csv`,
    [
      ["received", "kind", "status", "name", "email", "phone", "service"],
      ...rows.value.map((r) => [r.created_at, r.kind, r.status, r.name, r.email, r.phone, r.service]),
    ]
  );
}
</script>

<template>
  <div>
    <div class="a-page-head">
      <div>
        <h1>Reports</h1>
        <p>Build a lead and revenue-funnel report for any window, then export or print it.</p>
      </div>
      <div class="a-actions">
        <button class="a-btn" @click="csv"><i class="fa-solid fa-file-csv"></i> CSV</button>
        <button class="a-btn primary" @click="printSection(reportEl?.innerHTML, 'Lead report')">
          <i class="fa-solid fa-print"></i> Print / PDF
        </button>
      </div>
    </div>

    <div class="a-card" style="margin-bottom: 1.1rem">
      <div class="a-toolbar">
        <label class="a-small a-strong">From</label>
        <input v-model="from" type="date" class="a-input" />
        <label class="a-small a-strong">To</label>
        <input v-model="to" type="date" class="a-input" />
        <select v-model="status" class="a-select">
          <option value="all">All statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
          <option value="won">Won</option>
          <option value="closed">Closed</option>
          <option value="spam">Spam</option>
        </select>
        <button class="a-btn primary" @click="run"><i class="fa-solid fa-play"></i> Run report</button>
      </div>
    </div>

    <div v-if="loading" class="a-skel" style="height: 300px"></div>

    <div v-else ref="reportEl">
      <section class="a-kpis">
        <article class="a-kpi">
          <div class="row"><span class="lbl">Enquiries</span><span class="ic"><i class="fa-solid fa-inbox"></i></span></div>
          <div class="val">{{ rows.length }}</div>
          <span class="delta flat">{{ from }} → {{ to }}</span>
        </article>
        <article class="a-kpi">
          <div class="row"><span class="lbl">Won</span><span class="ic"><i class="fa-solid fa-trophy"></i></span></div>
          <div class="val">{{ rows.filter((r) => r.status === "won").length }}</div>
          <span class="delta up">{{ conversion }}% conversion</span>
        </article>
        <article class="a-kpi">
          <div class="row"><span class="lbl">Still open</span><span class="ic"><i class="fa-solid fa-hourglass-half"></i></span></div>
          <div class="val">{{ rows.filter((r) => ["new", "contacted", "qualified"].includes(r.status)).length }}</div>
          <span class="delta flat">awaiting follow-up</span>
        </article>
        <article class="a-kpi">
          <div class="row"><span class="lbl">Spam filtered</span><span class="ic"><i class="fa-solid fa-shield-halved"></i></span></div>
          <div class="val">{{ rows.filter((r) => r.status === "spam").length }}</div>
          <span class="delta flat">excluded from pipeline</span>
        </article>
      </section>

      <section class="a-grid cols-2" style="margin-bottom: 1.1rem">
        <article class="a-card">
          <div class="a-card-head"><h3>Enquiries per day</h3></div>
          <div class="a-card-body">
            <BarChart v-if="byDay.length" :data="byDay" :labels="['Leads']" mode="bar" :height="210" />
            <div v-else class="a-empty"><i class="fa-solid fa-chart-simple"></i>No data in this window.</div>
          </div>
        </article>
        <article class="a-card">
          <div class="a-card-head"><h3>Last 12 months</h3></div>
          <div class="a-card-body">
            <BarChart :data="monthlyData" :labels="['Leads', 'Won']" mode="grouped" :height="210" />
          </div>
        </article>
      </section>

      <section class="a-grid cols-2">
        <article class="a-card">
          <div class="a-card-head"><h3>By channel</h3></div>
          <div class="a-table-wrap">
            <table class="a-table">
              <thead><tr><th>Channel</th><th class="num">Count</th><th class="num">Share</th></tr></thead>
              <tbody>
                <tr v-for="[k, v] in byKind" :key="k">
                  <td style="text-transform: capitalize">{{ k }}</td>
                  <td class="num">{{ v }}</td>
                  <td class="num">{{ rows.length ? ((v / rows.length) * 100).toFixed(0) : 0 }}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>
        <article class="a-card">
          <div class="a-card-head"><h3>By status</h3></div>
          <div class="a-table-wrap">
            <table class="a-table">
              <thead><tr><th>Status</th><th class="num">Count</th><th class="num">Share</th></tr></thead>
              <tbody>
                <tr v-for="[k, v] in byStatus" :key="k">
                  <td style="text-transform: capitalize">{{ k }}</td>
                  <td class="num">{{ v }}</td>
                  <td class="num">{{ rows.length ? ((v / rows.length) * 100).toFixed(0) : 0 }}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </div>
  </div>
</template>
