<script setup>
import { ref, computed, onMounted } from "vue";
import { listMedia, uploadMedia, deleteMedia } from "../../lib/api";
import { notify, notifyError, confirmDialog } from "../../components/admin/ui";

const items = ref([]);
const loading = ref(true);
const uploading = ref(false);
const progress = ref(0);
const query = ref("");
const dragging = ref(false);
const selected = ref(null);

const filtered = computed(() =>
  items.value.filter((m) => !query.value || m.name.toLowerCase().includes(query.value.toLowerCase()))
);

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

async function upload(files) {
  const list = [...(files || [])];
  if (!list.length) return;
  uploading.value = true;
  let done = 0;
  for (const file of list) {
    try {
      const row = await uploadMedia(file);
      items.value.unshift(row);
      done++;
    } catch (e) {
      notifyError(e);
    }
    progress.value = Math.round((done / list.length) * 100);
  }
  uploading.value = false;
  progress.value = 0;
  if (done) notify(`${done} file${done > 1 ? "s" : ""} uploaded.`);
}

function drop(e) {
  dragging.value = false;
  upload(e.dataTransfer.files);
}

async function remove(item) {
  const ok = await confirmDialog({
    title: "Delete file?",
    body: `“${item.name}” will be removed from the media library. ImgBB-hosted images themselves remain on ImgBB; Supabase-hosted PDFs are deleted from storage.`,
    danger: true,
    label: "Delete file",
  });
  if (!ok) return;
  try {
    await deleteMedia(item);
    items.value = items.value.filter((m) => m.id !== item.id);
    if (selected.value?.id === item.id) selected.value = null;
    notify("File deleted.", "info");
  } catch (e) {
    notifyError(e);
  }
}

function copy(url) {
  navigator.clipboard?.writeText(url);
  notify("URL copied to clipboard.", "info");
}

const humanSize = (b) => (!b ? "—" : b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(0) + " KB" : (b / 1048576).toFixed(1) + " MB");

onMounted(load);
</script>

<template>
  <div>
    <div class="a-page-head">
      <div>
        <h1>Media library</h1>
        <p>Images are hosted on ImgBB; PDFs stay in the Supabase media bucket. Only staff can upload or remove library entries.</p>
      </div>
      <div class="a-actions">
        <button class="a-btn primary" @click="$refs.file.click()" :disabled="uploading">
          <i class="fa-solid fa-upload"></i> Upload files
        </button>
        <input ref="file" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf" hidden @change="upload($event.target.files)" />
      </div>
    </div>

    <div
      class="a-drop"
      :class="{ hover: dragging }"
      style="margin-bottom: 1.1rem"
      @dragover.prevent="dragging = true"
      @dragleave="dragging = false"
      @drop.prevent="drop"
      @click="$refs.file.click()"
    >
      <i class="fa-solid fa-cloud-arrow-up" style="font-size: 1.8rem; margin-bottom: 0.4rem; display: block"></i>
      <b>{{ uploading ? `Uploading… ${progress}%` : "Drag & drop images here" }}</b>
      <p class="a-small">JPG · PNG · WEBP · GIF · AVIF (3 MB max) · PDF (8 MB max)</p>
      <div v-if="uploading" class="a-progress" style="max-width: 320px; margin: 0.6rem auto 0">
        <span :style="{ width: progress + '%' }"></span>
      </div>
    </div>

    <div class="a-card">
      <div class="a-toolbar">
        <div class="a-search">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input v-model="query" class="a-input" placeholder="Search files…" />
        </div>
        <span class="a-small a-muted" style="margin-left: auto">{{ filtered.length }} files</span>
        <button class="a-btn sm" @click="load"><i class="fa-solid fa-rotate"></i></button>
      </div>

      <div class="a-card-body">
        <div v-if="loading" class="a-skel" style="height: 160px"></div>
        <div v-else-if="!filtered.length" class="a-empty">
          <i class="fa-regular fa-images"></i><b>Nothing uploaded yet</b>
          <p class="a-small">Drop a file above to get started.</p>
        </div>
        <div v-else class="a-media-grid">
          <div v-for="m in filtered" :key="m.id" class="a-media-tile" @click="selected = m">
            <img v-if="m.kind === 'image'" :src="m.url" :alt="m.name" loading="lazy" />
            <div v-else style="height: 110px; display: grid; place-items: center; color: var(--a-muted)">
              <i class="fa-solid fa-file-pdf" style="font-size: 2rem"></i>
            </div>
            <div class="meta">
              <span :title="m.name">{{ m.name }}</span>
              <span class="a-muted">{{ humanSize(m.size_bytes) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- detail drawer -->
    <div v-if="selected" class="a-modal">
      <div class="a-modal-scrim" @click="selected = null"></div>
      <div class="a-modal-card">
        <div class="a-modal-head">
          <h3>{{ selected.name }}</h3>
          <button class="a-btn ghost sm" @click="selected = null"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="a-modal-body">
          <img v-if="selected.kind === 'image'" :src="selected.url" :alt="selected.name" style="width: 100%; border-radius: 10px; margin-bottom: 0.8rem" />
          <dl class="a-kv">
            <dt>URL</dt><dd style="word-break: break-all">{{ selected.url }}</dd>
            <dt>Size</dt><dd>{{ humanSize(selected.size_bytes) }}</dd>
            <dt>Type</dt><dd>{{ selected.kind }}</dd>
            <dt>Uploaded</dt><dd>{{ new Date(selected.created_at).toLocaleString() }}</dd>
          </dl>
        </div>
        <div class="a-modal-foot">
          <button class="a-btn danger" style="margin-right: auto" @click="remove(selected)"><i class="fa-solid fa-trash"></i> Delete</button>
          <button class="a-btn" @click="copy(selected.url)"><i class="fa-regular fa-copy"></i> Copy URL</button>
          <a class="a-btn primary" :href="selected.url" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open</a>
        </div>
      </div>
    </div>
  </div>
</template>
