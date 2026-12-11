<script setup>
import { site } from "../stores/site";
import { ui, closeTeam, openQuote } from "../stores/ui";

function requestConsult() {
  closeTeam();
  openQuote();
}
</script>

<template>
  <div class="modal" :class="{ open: !!ui.teamMember }" :aria-hidden="!ui.teamMember" role="dialog" aria-modal="true">
    <div class="modal-backdrop" @click="closeTeam"></div>
    <div v-if="ui.teamMember" class="modal-card">
      <button class="modal-close" aria-label="Close" @click="closeTeam"><i class="fa-solid fa-xmark"></i></button>
      <div class="team-modal-head">
        <img :src="ui.teamMember.img" :alt="ui.teamMember.name" />
        <div>
          <span>{{ ui.teamMember.role.toUpperCase() }}</span>
          <h3 style="margin: 0.2rem 0">{{ ui.teamMember.name }}</h3>
          <p style="font-size: 0.88rem">
            <i class="fa-solid fa-envelope" style="color: var(--orange)"></i> via {{ site.email }}
          </p>
        </div>
      </div>
      <p>{{ ui.teamMember.bio }}</p>
      <button class="btn btn-primary" style="margin-top: 1.3rem" @click="requestConsult">
        Request a Consultation
      </button>
    </div>
  </div>
</template>
