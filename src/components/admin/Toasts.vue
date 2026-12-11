<script setup>
import { toasts, dismiss } from "./ui";
</script>

<template>
  <div class="a-toasts" aria-live="polite">
    <div v-for="t in toasts" :key="t.id" class="a-toast" :class="t.kind" @click="dismiss(t.id)">
      <i
        :class="
          t.kind === 'error'
            ? 'fa-solid fa-circle-exclamation'
            : t.kind === 'info'
            ? 'fa-solid fa-circle-info'
            : 'fa-solid fa-circle-check'
        "
      ></i>
      <span>{{ t.message }}</span>
    </div>
  </div>
</template>
