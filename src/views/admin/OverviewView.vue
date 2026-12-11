<script setup>
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { fetchOverview, fetchTimeseries, fetchTop, listLeads, listComments } from "../../lib/api";
import { state as auth } from "../../stores/auth";
import BarChart from "../../components/admin/BarChart.vue";
import DonutChart from "../../components/admin/DonutChart.vue";
import { notifyError } from "../../components/admin/ui";

const router = useRouter();
const loading = ref(true);
const kpi = ref({});
const series = ref([]);
const top = ref({});
const recentLeads = ref([]);
const pending = ref([]);
const days = ref(30);

const seriesData = computed(() =>
  series.value.map((d) => ({ label: d.date.slice(5), values: [d.views, d.leads] }))
);

const pct = (now, before) => {
  if (!before) return now ? 100 : 0;
  return Math.round(((now - before) / before) * 100);
};

function delta(now, before) {
  const d = pct(now, before);
  return { d, cls: d > 0 ? "up" : d < 0 ? "down" : "flat", icon: d > 0 ? "fa-arrow-trend-up" : d < 0 ? "fa-arrow-trend-down" : "fa-minus" };
}

async function load() {
  loading.value = true;
  try {
    const [o, s, t, leads, comments] = await Promise.all([
      fetchOverview(),
      fetchTimeseries(days.value),
      fetchTop(days.value),
      listLeads({ from: 0, to: 5 }),
      listComments({ status: "pending" }),
    ]);
    kpi.value = o;
    series.value = s;
    top.value = t;
    recentLeads.value = leads.rows;
    pending.value = comments.slice(0, 4);
  } catch (e) {
    notifyError(e);
  } finally {
    loading.value = false;
  }
}

const greeting = computed(() => {
  const h = new Date().getHours();
  const part = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return `${part}, ${auth.profile?.full_name?.split(" ")[0] || "there"}`;
});

onMounted(load);
</script>

<template>
  <div>
    <div class="a-page-head">
      <div>
        <h1>{{ greeting }}</h1>
        <p>Here is what is happening with the ETAX website today.</p>
      </div>
      <div class="a-actions">
        <select v-model.number="days" class="a-select" style="width: auto" @change="load">
          <option :value="7">Last 7 days</option>
          <option :value="30">Last 30 days</option>
          <option :value="90">Last 90 days</option>
        </select>
        <button class="a-btn" @click="load"><i class="fa-solid fa-rotate"></i> Refresh</button>
        <RouterLink class="a-btn primary" to="/dashboard/content/services">
          <i class="fa-solid fa-pen-to-square"></i> Edit content
        </RouterLink>
      </div>
    </div>

    <div v-if="loading" class="a-grid">
      <div class="a-skel" style="height: 96px"></div>
      <div class="a-skel" style="height: 260px"></div>
    </div>

    <template v-else>
      <section class="a-kpis">
        <article class="a-kpi">
          <div class="row">
            <span class="lbl">New leads</span>
            <span class="ic"><i class="fa-solid fa-inbox"></i></span>
          </div>
          <div class="val">{{ kpi.leads_new ?? 0 }}</div>
          <span class="delta" :class="delta(kpi.leads_week, kpi.leads_prev_week).cls">
            <i class="fa-solid" :class="delta(kpi.leads_week, kpi.leads_prev_week).icon"></i>
            {{ Math.abs(pct(kpi.leads_week, kpi.leads_prev_week)) }}% vs last week
          </span>
        </article>

        <article class="a-kpi">
          <div class="row">
            <span class="lbl">Page views (7d)</span>
            <span class="ic"><i class="fa-solid fa-chart-line"></i></span>
          </div>
          <div class="val">{{ (kpi.views_week ?? 0).toLocaleString() }}</div>
          <span class="delta" :class="delta(kpi.views_week, kpi.views_prev_week).cls">
            <i class="fa-solid" :class="delta(kpi.views_week, kpi.views_prev_week).icon"></i>
            {{ Math.abs(pct(kpi.views_week, kpi.views_prev_week)) }}% vs last week
          </span>
        </article>

        <article class="a-kpi">
          <div class="row">
            <span class="lbl">Total leads</span>
            <span class="ic"><i class="fa-solid fa-users"></i></span>
          </div>
          <div class="val">{{ (kpi.leads_total ?? 0).toLocaleString() }}</div>
          <span class="delta up"><i class="fa-solid fa-trophy"></i> {{ kpi.leads_won ?? 0 }} won</span>
        </article>

        <article class="a-kpi">
          <div class="row">
            <span class="lbl">Content items</span>
            <span class="ic"><i class="fa-solid fa-layer-group"></i></span>
          </div>
          <div class="val">{{ (kpi.content_total ?? 0).toLocaleString() }}</div>
          <span class="delta flat">
            <i class="fa-solid fa-pen"></i> {{ kpi.content_draft ?? 0 }} draft
          </span>
        </article>
      </section>

      <section class="a-grid side" style="margin-bottom: 1.1rem">
        <article class="a-card">
          <div class="a-card-head">
            <div>
              <h3>Traffic &amp; enquiries</h3>
              <p class="a-small a-muted">Views and leads per day, last {{ days }} days</p>
            </div>
            <RouterLink class="a-btn sm" to="/dashboard/analytics">Full analytics</RouterLink>
          </div>
          <div class="a-card-body">
            <BarChart
              :data="seriesData"
              :labels="['Page views', 'Leads']"
              mode="grouped"
              :height="240"
              :format="(v) => v.toLocaleString()"
            />
          </div>
        </article>

        <article class="a-card">
          <div class="a-card-head">
            <h3>Leads by type</h3>
          </div>
          <div class="a-card-body">
            <DonutChart :items="(top.leads_by_kind || []).map((x) => ({ label: x.kind, value: x.count }))" />
          </div>
          <div class="a-card-head" style="border-bottom: 0; border-top: 1px solid var(--a-line)">
            <h3>Most viewed pages</h3>
          </div>
          <div class="a-card-body" style="padding-top: 0.3rem">
            <ul class="a-small">
              <li v-for="p in (top.pages || []).slice(0, 5)" :key="p.path" style="display: flex; justify-content: space-between; gap: 0.6rem; padding: 0.32rem 0">
                <span class="a-truncate" :title="p.path">{{ p.path }}</span>
                <b>{{ p.count }}</b>
              </li>
              <li v-if="!(top.pages || []).length" class="a-muted">No traffic recorded yet.</li>
            </ul>
          </div>
        </article>
      </section>

      <section class="a-grid side">
        <article class="a-card">
          <div class="a-card-head">
            <h3>Latest enquiries</h3>
            <RouterLink class="a-btn sm" to="/dashboard/leads">Open inbox</RouterLink>
          </div>
          <div class="a-table-wrap">
            <table class="a-table">
              <thead>
                <tr><th>Person</th><th>Type</th><th>Subject</th><th>Status</th><th>Received</th></tr>
              </thead>
              <tbody>
                <tr v-for="l in recentLeads" :key="l.id" style="cursor: pointer" @click="router.push('/dashboard/leads')">
                  <td>
                    <b>{{ l.name || "—" }}</b>
                    <div class="a-small a-muted">{{ l.email || l.phone }}</div>
                  </td>
                  <td><span class="a-badge muted">{{ l.kind }}</span></td>
                  <td class="a-truncate">{{ l.service || l.subject || l.message || "—" }}</td>
                  <td><span class="a-badge" :class="l.status === 'new' ? 'primary' : l.status === 'won' ? 'ok' : 'info'">{{ l.status }}</span></td>
                  <td class="a-small a-muted">{{ new Date(l.created_at).toLocaleDateString() }}</td>
                </tr>
                <tr v-if="!recentLeads.length"><td colspan="5" class="a-empty"><i class="fa-regular fa-inbox"></i>No enquiries yet.</td></tr>
              </tbody>
            </table>
          </div>
        </article>

        <article class="a-card">
          <div class="a-card-head">
            <h3>Needs review</h3>
            <RouterLink class="a-btn sm" to="/dashboard/comments">Comments</RouterLink>
          </div>
          <div class="a-card-body">
            <div v-for="c in pending" :key="c.id" style="border-bottom: 1px solid var(--a-line); padding: 0.55rem 0">
              <b class="a-small">{{ c.name }}</b>
              <p class="a-small a-muted a-truncate">{{ c.body }}</p>
              <span class="a-badge warn" style="margin-top: 0.3rem">pending</span>
            </div>
            <div v-if="!pending.length" class="a-empty" style="padding: 1.4rem 0">
              <i class="fa-regular fa-circle-check"></i>Nothing waiting for review.
            </div>
          </div>
        </article>
      </section>
    </template>
  </div>
</template>
