<script setup>
import { ref, computed } from "vue";
import { posts } from "../stores/site";
import PageHeader from "../components/PageHeader.vue";
import SectionHead from "../components/SectionHead.vue";
import PostCard from "../components/PostCard.vue";
import CallbackForm from "../components/CallbackForm.vue";

const categories = ["All", ...new Set(posts.map((p) => p.cat))];
const activeCat = ref("All");
const query = ref("");

const visible = computed(() => {
  const q = query.value.trim().toLowerCase();
  return posts.filter(
    (p) =>
      (activeCat.value === "All" || p.cat === activeCat.value) &&
      `${p.title} ${p.excerpt} ${p.cat}`.toLowerCase().includes(q)
  );
});
</script>

<template>
  <div>
    <PageHeader title="Latest News" crumb="News & Insights" img="/images/blog-post.jpg" />

    <section class="section">
      <div class="container">
        <SectionHead
          eyebrow="Our Blog"
          title="Guides, Deadlines & NBR Updates"
          text="Search articles or filter by topic — written by practising consultants, not content writers."
          center
        />
        <div class="blog-tools">
          <div class="blog-search">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input v-model="query" type="text" placeholder="Search articles… (e.g. VAT, RJSC, freelancer)" />
          </div>
        </div>
        <div class="filter-bar">
          <button
            v-for="c in categories"
            :key="c"
            class="filter-btn"
            :class="{ active: activeCat === c }"
            @click="activeCat = c"
          >
            {{ c }}
          </button>
        </div>
        <div class="grid-3">
          <PostCard v-for="(p, i) in visible" :key="p.slug" :post="p" :index="i" />
        </div>
        <div v-if="!visible.length" class="empty-state">
          <i class="fa-solid fa-newspaper"></i>
          <h3 style="margin: 0.7rem 0 0.3rem">No articles found</h3>
          <p>Try a different keyword or category.</p>
        </div>
      </div>
    </section>

    <CallbackForm />
  </div>
</template>
