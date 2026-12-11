<script setup>
import { confirmState, resolveConfirm } from "./ui";
</script>

<template>
  <div v-if="confirmState.open" class="a-modal">
    <div class="a-modal-scrim" @click="resolveConfirm(false)"></div>
    <div class="a-modal-card" style="width: min(440px, 100%)">
      <div class="a-modal-head">
        <h3>{{ confirmState.title }}</h3>
        <button class="a-btn ghost sm" @click="resolveConfirm(false)"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="a-modal-body">
        <p class="a-small">{{ confirmState.body }}</p>
      </div>
      <div class="a-modal-foot">
        <button class="a-btn" @click="resolveConfirm(false)">Cancel</button>
        <button class="a-btn" :class="confirmState.danger ? 'danger' : 'primary'" @click="resolveConfirm(true)">
          {{ confirmState.label }}
        </button>
      </div>
    </div>
  </div>
</template>
