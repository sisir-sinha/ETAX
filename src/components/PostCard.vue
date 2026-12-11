<script setup>
import { columnAos } from "../lib/utils";

const props = defineProps({
  post: { type: Object, required: true },
  index: { type: Number, default: 0 },
  pattern: { type: String, default: "" },
});

const aos = props.pattern === "columns" ? columnAos(props.index) : "fade-up";
const delay = (props.index % 3) * 90;
</script>

<template>
  <article class="blog-card" :data-cat="post.cat" :data-aos="aos" :data-aos-delay="delay">
    <div class="blog-media">
      <RouterLink :to="`/post/${post.slug}`">
        <img :src="post.img" :alt="post.title" loading="lazy" />
      </RouterLink>
      <span class="blog-date"><i class="fa-regular fa-calendar"></i> {{ post.date }}</span>
    </div>
    <div class="blog-body">
      <div class="blog-meta">
        <span><i class="fa-solid fa-folder-open"></i> {{ post.cat }}</span>
        <span><i class="fa-solid fa-user-pen"></i> {{ post.author.split(",")[0] }}</span>
        <span><i class="fa-regular fa-clock"></i> {{ post.read }}</span>
      </div>
      <h4>
        <RouterLink :to="`/post/${post.slug}`">{{ post.title }}</RouterLink>
      </h4>
      <p>{{ post.excerpt }}</p>
      <RouterLink class="link-arrow" :to="`/post/${post.slug}`">
        Continue Reading <i class="fa-solid fa-arrow-right"></i>
      </RouterLink>
    </div>
  </article>
</template>
