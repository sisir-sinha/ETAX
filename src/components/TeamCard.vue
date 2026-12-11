<script setup>
import { site } from "../stores/site";
import { openTeam } from "../stores/ui";

const props = defineProps({
  member: { type: Object, required: true },
  index: { type: Number, default: 0 },
});

function open(e) {
  // Social links inside the card should keep their own behaviour.
  if (e.target.closest("a")) return;
  openTeam(props.member);
}
</script>

<template>
  <article
    class="team-card"
    :data-aos="'fade-up'"
    :data-aos-delay="(index % 4) * 80"
    tabindex="0"
    role="button"
    :aria-label="`About ${member.name}`"
    @click="open"
    @keydown.enter="open"
  >
    <div class="t-media">
      <img :src="member.img" :alt="member.name" loading="lazy" />
      <div class="team-socials">
        <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
        <a href="#" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
        <a :href="`mailto:${site.email}`" aria-label="Email"><i class="fa-solid fa-envelope"></i></a>
      </div>
    </div>
    <div class="team-body">
      <h4>{{ member.name }}</h4>
      <span>{{ member.role.toUpperCase() }}</span>
    </div>
  </article>
</template>
