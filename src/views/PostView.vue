<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { posts } from "../stores/site";
import { fetchComments, submitComment } from "../lib/public-api";
import { getLocalComments, addLocalComment } from "../lib/leads";
import { isEmail } from "../lib/utils";
import { openQuote, showToast } from "../stores/ui";
import PageHeader from "../components/PageHeader.vue";
import SectionHead from "../components/SectionHead.vue";
import PostCard from "../components/PostCard.vue";
import NotFoundBlock from "../components/NotFoundBlock.vue";

const route = useRoute();

const post = computed(() => posts.find((p) => p.slug === route.params.slug));
const related = computed(() => {
  const p = post.value;
  if (!p) return [];
  return posts
    .filter((x) => x.slug !== p.slug && x.cat === p.cat)
    .concat(posts.filter((x) => x.slug !== p.slug && x.cat !== p.cat))
    .slice(0, 3);
});
const categories = computed(() => [...new Set(posts.map((p) => p.cat))]);
const initials = computed(() =>
  post.value
    ? post.value.author
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : ""
);

const comments = ref([]);
const posting = ref(false);
const loadComments = async (slug) => {
  if (!slug) return;
  const remote = await fetchComments(slug);
  comments.value = [...getLocalComments(slug), ...remote].sort(
    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
  );
};
watch(() => route.params.slug, (slug) => loadComments(slug), { immediate: true });

const form = ref({ name: "", email: "", text: "" });
const errors = ref({ name: false, email: false, text: false });
const note = ref({ text: "", ok: false });

async function submit() {
  errors.value = {
    name: !form.value.name.trim(),
    email: !isEmail(form.value.email),
    text: form.value.text.trim().length < 3,
  };
  if (errors.value.name || errors.value.email || errors.value.text) {
    note.value = { text: "Please add your name, a valid email and a comment.", ok: false };
    return;
  }
  posting.value = true;
  const res = await submitComment({
    postSlug: route.params.slug,
    name: form.value.name.trim(),
    email: form.value.email.trim(),
    body: form.value.text.trim(),
  });
  posting.value = false;

  if (res.ok) {
    note.value = { text: "Thanks! Your comment was submitted and will appear once approved.", ok: true };
    showToast("Comment submitted for moderation.");
  } else {
    addLocalComment(route.params.slug, { name: form.value.name.trim(), date: "Just now", text: form.value.text.trim() });
    await loadComments(route.params.slug);
    note.value = { text: "Saved locally — it will appear for you now and be reviewed by our team.", ok: true };
    showToast("Comment saved.", false);
  }
  form.value = { name: "", email: "", text: "" };
}
</script>

<template>
  <div v-if="post">
    <PageHeader title="News Detail" :crumb="post.cat" img="/images/blog-post.jpg" />

    <section class="section">
      <div class="container">
        <div class="detail-grid">
          <aside class="sidebar">
            <div class="side-card">
              <h4>Categories</h4>
              <div class="side-links">
                <RouterLink
                  v-for="c in categories"
                  :key="c"
                  to="/blog"
                  :class="{ active: c === post.cat }"
                >
                  {{ c }}<i class="fa-solid fa-angle-right"></i>
                </RouterLink>
              </div>
            </div>
            <div class="side-card">
              <h4>Recent Posts</h4>
              <div class="side-links">
                <RouterLink v-for="x in posts.slice(0, 4)" :key="x.slug" :to="`/post/${x.slug}`">
                  {{ x.title }}<i class="fa-solid fa-angle-right"></i>
                </RouterLink>
              </div>
            </div>
            <div class="help-box">
              <h4>Need help with this topic?</h4>
              <p>Our consultants handle exactly this — every week.</p>
              <button class="btn btn-primary btn-block" style="margin-top: 1rem" @click="openQuote()">
                Ask a Consultant
              </button>
            </div>
          </aside>

          <article class="detail-main">
            <img class="hero-img" :src="post.img" :alt="post.title" />
            <div class="post-meta">
              <span><i class="fa-regular fa-calendar"></i> {{ post.date }}</span>
              <span><i class="fa-solid fa-user-pen"></i> {{ post.author }}</span>
              <span><i class="fa-solid fa-folder-open"></i> {{ post.cat }}</span>
              <span><i class="fa-regular fa-clock"></i> {{ post.read }}</span>
            </div>
            <h2 style="margin-top: 0.2rem">{{ post.title }}</h2>
            <p v-for="(par, i) in post.body" :key="i">{{ par }}</p>

            <div class="author-box">
              <span class="av">{{ initials }}</span>
              <div>
                <strong>{{ post.author }}</strong>
                <p style="font-size: 0.92rem">
                  Practising consultant at ETAX, Dhaka. Writes the guides our own clients receive
                  after every Finance Act.
                </p>
              </div>
            </div>

            <h2 style="font-size: 1.35rem">Leave A Comment</h2>
            <p style="font-family: var(--head); font-weight: 700; color: var(--navy-ink)">
              {{ comments.length }} Comment{{ comments.length === 1 ? "" : "s" }}
            </p>
            <div>
              <div v-for="(c, i) in comments" :key="i" class="comment">
                <span class="av">{{ (c.name.trim()[0] || "E").toUpperCase() }}</span>
                <div>
                  <strong>{{ c.name }}</strong><time>{{ c.date }}</time>
                  <p style="font-size: 0.93rem">{{ c.text }}</p>
                </div>
              </div>
            </div>

            <form
              class="form-card"
              style="margin-top: 1.4rem; border: 1px solid var(--line)"
              novalidate
              @submit.prevent="submit"
            >
              <div class="form-row">
                <div class="form-group">
                  <label>Name *</label>
                  <input v-model="form.name" type="text" placeholder="Your name" :class="{ err: errors.name }" />
                </div>
                <div class="form-group">
                  <label>Email *</label>
                  <input v-model="form.email" type="email" placeholder="you@example.com" :class="{ err: errors.email }" />
                </div>
              </div>
              <div class="form-group">
                <label>Comment *</label>
                <textarea v-model="form.text" rows="4" placeholder="Share your experience or ask a question…" :class="{ err: errors.text }"></textarea>
              </div>
              <button class="btn btn-primary" type="submit" :disabled="posting"><i class="fa-solid fa-comment"></i> {{ posting ? "Posting…" : "Post Comment" }}</button>
              <p class="form-note" :class="note.text ? (note.ok ? 'ok' : 'bad') : ''" role="status">{{ note.text }}</p>
            </form>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-ice">
      <div class="container">
        <SectionHead eyebrow="Keep reading" title="Related Articles" center />
        <div class="grid-3">
          <PostCard v-for="(p, i) in related" :key="p.slug" :post="p" :index="i" />
        </div>
      </div>
    </section>
  </div>
  <div v-else><NotFoundBlock /></div>
</template>
