<script setup>
import { ref, onMounted } from "vue";
import { listMedia, uploadMedia } from "../../lib/api";
import { notify, notifyError } from "./ui";

/* Modal media library: upload, search, pick. Emits the chosen URL. */
const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: "Choose an image" },
});
const emit = defineEmits(["close", "pick"]);

const items = ref([]);
const loading = ref(false);
const query = ref("");
const uploading = ref(false);
const dragging = ref(false);

async function load() {
  loading.value = true;
  try {
    items.value = await listMedia();
  } catch (e) {
    notifyError(e);
  } finally {
    loading.value = false;
  }
}

async function onFiles(files) {
  const file = files?.[0];
  if (!file) return;
  uploading.value = true;
  try {
    const row = await uploadMedia(file);
    items.value.unshift(row);
    notify("Uploaded " + row.name);
    emit("pick", row.url);
  } catch (e) {
    notifyError(e);
  } finally {
    uploading.value = false;
  }
}

function drop(e) {
  dragging.value = false;
  onFiles(e.dataTransfer.files);
}

onMounted(load);
</script>

<template>
  <div v-if="open" class="a-modal">
    <div class="a-modal-scrim" @click="emit('close')"></div>
    <div class="a-modal-card wide">
      <div class="a-modal-head">
        <h3>{{ title }}</h3>
        <button class="a-btn ghost sm" @click="emit('close')"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="a-modal-body">
        <div
          class="a-drop"
          :class="{ hover: dragging }"
          style="margin-bottom: 1rem"
          @dragover.prevent="dragging = true"
          @dragleave="dragging = false"
          @drop.prevent="drop"
          @click="$refs.file.click()"
        >
          <i class="fa-solid fa-cloud-arrow-up" style="font-size: 1.6rem; margin-bottom: 0.4rem; display: block"></i>
          <b>{{ uploading ? "Uploading…" : "Drop a file here or click to upload" }}</b>
          <p class="a-small">Images: JPG, PNG, WEBP, GIF, AVIF · max 3 MB. PDF · max 8 MB</p>
          <input ref="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf" hidden @change="onFiles($event.target.files)" />
        </div>

        <div class="a-search" style="max-width: none; margin-bottom: 0.8rem">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input v-model="query" class="a-input" placeholder="Search uploads…" />
        </div>

        <div v-if="loading" class="a-skel" style="height: 90px"></div>
        <div v-else-if="!items.length" class="a-empty">
          <i class="fa-regular fa-images"></i>
          No uploads yet — add your first image above.
        </div>
        <div v-else class="a-media-grid">
          <div
            v-for="m in items.filter((x) => !query || x.name.toLowerCase().includes(query.toLowerCase()))"
            :key="m.id"
            class="a-media-tile"
            style="cursor: pointer"
            @click="emit('pick', m.url)"
          >
            <img :src="m.url" :alt="m.name" loading="lazy" />
            <div class="meta"><span>{{ m.name }}</span></div>
          </div>
        </div>

        <p class="a-small a-muted" style="margin-top: 0.8rem">
          Tip: the site's built-in artwork lives at <code class="a-small">/images/…</code> — you can paste those paths
          directly too.
        </p>
      </div>
    </div>
  </div>
</template>
