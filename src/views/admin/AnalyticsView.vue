<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { fetchOverview, fetchTimeseries, fetchTop } from "../../lib/api";
import BarChart from "../../components/admin/BarChart.vue";
import DonutChart from "../../components/admin/DonutChart.vue";
import { notifyError } from "../../components/admin/ui";
import { downloadCsv } from "../../lib/csv";

const loading = ref(true);
const days = ref(30);
const kpi = ref({});
const series = ref([]);
const top = ref({});

const viewsData = computed(() => series.value.map((d) => ({ label: d.date.slice(5), values: [d.views] })));
const leadsData = computed(() => series.value.map((d) => ({ label: d.date.slice(5), values: [d.leads] })));

const totals = computed(() => {
  const v = series.value.reduce((s, d) => s + d.views, 0);
  const l = series.value.reduce((s, d) => s + d.leads, 0);
  return { views: v, leads: l, conv: v ? ((l / v) * 100).toFixed(2) : "0.00", avg: series.value.length ? Math.round(v / series.value.length) : 0 };
});

async function load() {
  loading.value = true;
  try {
    const [o, s, t] = await Promise.all([fetchOverview(), fetchTimeseries(days.value), fetchTop(days.value, )]);
    kpi.value = o;
    series.value = s;
    top.value = t;
  } catch (e) {
    notifyError(e);
  } finally {
    loading.value = false;
  }
}

function exportSeries() {
  downloadCsv(
    `etax-analytics-${days.value}d-${new Date().toISOString().slice(0, 10)}.csv`,
    [["date", "page_views", "leads"], ...series.value.map((d) => [d.date, d.views, d.leads])]
  );
}

watch(days, load);
onMounted(load);
</script>

<template>
  <div>
    <div class="a-page-head">
      <div>
        <h1>Analytics</h1>
        <p>First-party traffic measurement — no third-party trackers, no cookies.</p>
      </div>
      <div class="a-actions">
        <select v-model.number="days" class="a-select" style="width: auto">
          <option :value="7">Last 7 days</option>
          <option :value="30">Last 30 days</option>
          <option :value="90">Last 90 days</option>
          <option :value="365">Last 12 months</option>
        </select>
        <button class="a-btn" @click="exportSeries"><i class="fa-solid fa-download"></i> Export CSV</button>
      </div>
    </div>

    <div v-if="loading" class="a-skel" style="height: 300px"></div>

    <template v-else>
      <section class="a-kpis">
        <article class="a-kpi">
          <div class="row"><span class="lbl">Page views</span><span class="ic"><i class="fa-solid fa-eye"></i></span></div>
          <div class="val">{{ totals.views.toLocaleString() }}</div>
          <span class="delta flat"><i class="fa-solid fa-calendar-day"></i> {{ totals.avg }} / day</span>
        </article>
        <article class="a-kpi">
          <div class="row"><span class="lbl">Leads</span><span class="ic"><i class="fa-solid fa-user-plus"></i></span></div>
          <div class="val">{{ totals.leads.toLocaleString() }}</div>
          <span class="delta up"><i class="fa-solid fa-percent"></i> {{ totals.conv }}% conversion</span>
        </article>
        <article class="a-kpi">
          <div class="row"><span class="lbl">Views today</span><span class="ic"><i class="fa-solid fa-bolt"></i></span></div>
          <div class="val">{{ (kpi.views_today ?? 0).toLocaleString() }}</div>
          <span class="delta flat">All time: {{ (kpi.views_total ?? 0).toLocaleString() }}</span>
        </article>
        <article class="a-kpi">
          <div class="row"><span class="lbl">New leads</span><span class="ic"><i class="fa-solid fa-inbox"></i></span></div>
          <div class="val">{{ kpi.leads_new ?? 0 }}</div>
          <span class="delta flat">{{ kpi.leads_won ?? 0 }} won · {{ kpi.leads_total ?? 0 }} total</span>
        </article>
      </section>

      <section class="a-grid" style="margin-bottom: 1.1rem">
        <article class="a-card">
          <div class="a-card-head"><h3>Page views per day</h3></div>
          <div class="a-card-body">
            <BarChart :data="viewsData" :labels="['Page views']" mode="line" :height="240" :format="(v) => v.toLocaleString()" />
          </div>
        </article>
        <article class="a-card">
          <div class="a-card-head"><h3>Leads per day</h3></div>
          <div class="a-card-body">
            <BarChart :data="leadsData" :labels="['Leads']" mode="bar" :height="240" :format="(v) => v.toLocaleString()" />
          </div>
        </article>
      </section>

      <section class="a-grid cols-3">
        <article class="a-card">
          <div class="a-card-head"><h3>Top pages</h3></div>
          <div class="a-card-body">
            <ul>
              <li v-for="p in top.pages || []" :key="p.path" style="margin-bottom: 0.6rem">
                <div style="display: flex; justify-content: space-between; gap: 0.5rem" class="a-small">
                  <span class="a-truncate" :title="p.path">{{ p.path }}</span><b>{{ p.count }}</b>
                </div>
                <div class="a-progress" style="margin-top: 3px">
                  <span :style="{ width: (p.count / (top.pages?.[0]?.count || 1)) * 100 + '%' }"></span>
                </div>
              </li>
              <li v-if="!(top.pages || []).length" class="a-muted a-small">No data yet.</li>
            </ul>
          </div>
        </article>

        <article class="a-card">
          <div class="a-card-head"><h3>Referrers</h3></div>
          <div class="a-card-body">
            <ul>
              <li v-for="r in top.referrers || []" :key="r.referrer" style="display: flex; justify-content: space-between; padding: 0.32rem 0" class="a-small">
                <span class="a-truncate" :title="r.referrer">{{ r.referrer }}</span><b>{{ r.count }}</b>
              </li>
              <li v-if="!(top.referrers || []).length" class="a-muted a-small">No data yet.</li>
            </ul>
          </div>
        </article>

        <article class="a-card">
          <div class="a-card-head"><h3>Devices</h3></div>
          <div class="a-card-body">
            <DonutChart :items="(top.devices || []).map((d) => ({ label: d.device, value: d.count }))" :size="130" />
          </div>
        </article>
      </section>

      <section class="a-grid cols-2" style="margin-top: 1.1rem">
        <article class="a-card">
          <div class="a-card-head"><h3>Leads by channel</h3></div>
          <div class="a-card-body">
            <DonutChart :items="(top.leads_by_kind || []).map((d) => ({ label: d.kind, value: d.count }))" />
          </div>
        </article>
        <article class="a-card">
          <div class="a-card-head"><h3>Pipeline status</h3></div>
          <div class="a-card-body">
            <DonutChart :items="(top.leads_by_status || []).map((d) => ({ label: d.status, value: d.count }))" />
          </div>
        </article>
      </section>
    </template>
  </div>
</template>
