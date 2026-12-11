<script setup>
import { ref, onMounted } from "vue";
import { supabase } from "../../lib/supabase";
import { schemas } from "../../lib/schemas";

const counts = ref({});
const loading = ref(true);

onMounted(async () => {
  const { data } = await supabase.from("content").select("collection,status");
  const map = {};
  for (const row of data || []) {
    map[row.collection] ||= { total: 0, published: 0, draft: 0 };
    map[row.collection].total++;
    map[row.collection][row.status]++;
  }
  counts.value = map;
  loading.value = false;
});
</script>

<template>
  <div>
    <div class="a-page-head">
      <div>
        <h1>Content</h1>
        <p>Every word and image on the website. Changes go live immediately for published items.</p>
      </div>
      <div class="a-actions">
        <a class="a-btn" href="/" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Preview site</a>
      </div>
    </div>

    <div v-if="loading" class="a-grid cols-3">
      <div v-for="i in 6" :key="i" class="a-skel" style="height: 120px"></div>
    </div>

    <section v-else class="a-grid cols-3">
      <RouterLink
        v-for="(schema, key) in schemas"
        :key="key"
        :to="`/dashboard/content/${key}`"
        class="a-card"
        style="padding: 1.15rem; display: block; transition: 0.18s"
      >
        <div style="display: flex; align-items: center; gap: 0.7rem; margin-bottom: 0.6rem">
          <span class="a-kpi" style="padding: 0; border: 0; box-shadow: none; width: auto">
            <span class="ic" style="margin: 0"><i :class="schema.icon"></i></span>
          </span>
          <div>
            <h3 style="font-size: 0.98rem">{{ schema.label }}</h3>
            <p class="a-small a-muted">{{ counts[key]?.total || 0 }} items</p>
          </div>
          <i class="fa-solid fa-arrow-right" style="margin-left: auto; color: var(--a-muted)"></i>
        </div>
        <p class="a-small a-muted">{{ schema.description }}</p>
        <div style="display: flex; gap: 0.35rem; margin-top: 0.7rem">
          <span class="a-badge ok">{{ counts[key]?.published || 0 }} published</span>
          <span v-if="counts[key]?.draft" class="a-badge warn">{{ counts[key].draft }} draft</span>
        </div>
      </RouterLink>
    </section>
  </div>
</template>
