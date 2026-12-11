<script setup>
import { ui, closeVideo } from "../stores/ui";
</script>

<template>
  <div class="modal" :class="{ open: ui.videoOpen }" :aria-hidden="!ui.videoOpen" role="dialog" aria-modal="true">
    <div class="modal-backdrop" @click="closeVideo"></div>
    <div class="modal-card modal-video">
      <button class="modal-close" aria-label="Close" @click="closeVideo"><i class="fa-solid fa-xmark"></i></button>
      <div class="video-frame">
        <iframe
          v-if="ui.videoOpen"
          src="https://www.youtube-nocookie.com/embed/KbxSN5CC-Vk?rel=0"
          title="How to submit income tax e-Return online in Bangladesh"
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>
    </div>
  </div>
</template>
