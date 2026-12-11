<script setup>
import { ref, onMounted, watch } from "vue";
import { listComments, setCommentStatus, deleteComment } from "../../lib/api";
import { notify, notifyError, confirmDialog } from "../../components/admin/ui";

const items = ref([]);
const loading = ref(true);
const filter = ref("pending");

async function load() {
  loading.value = true;
  try {
    items.value = await listComments({ status: filter.value });
  } catch (e) {
    notifyError(e);
  } finally {
    loading.value = false;
  }
}

async function moderate(item, status) {
  try {
    await setCommentStatus(item.id, status);
    if (filter.value !== "all") items.value = items.value.filter((c) => c.id !== item.id);
    else item.status = status;
    notify(status === "approved" ? "Comment approved and live." : "Marked as spam.", status === "approved" ? "ok" : "info");
    emit("refresh-badges");
  } catch (e) {
    notifyError(e);
  }
}

async function remove(item) {
  const ok = await confirmDialog({ title: "Delete comment?", body: "It will be permanently removed.", danger: true, label: "Delete" });
  if (!ok) return;
  try {
    await deleteComment(item.id);
    items.value = items.value.filter((c) => c.id !== item.id);
    notify("Deleted.", "info");
  } catch (e) {
    notifyError(e);
  }
}

const emit = defineEmits(["refresh-badges"]);
watch(filter, load);
onMounted(load);

const badge = (s) => (s === "approved" ? "ok" : s === "pending" ? "warn" : "danger");
</script>

<template>
  <div>
    <div class="a-page-head">
      <div>
        <h1>Comments</h1>
        <p>Reader comments stay hidden until approved — this keeps spam off the public articles.</p>
      </div>
      <div class="a-actions">
        <select v-model="filter" class="a-select" style="width: auto">
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="spam">Spam</option>
          <option value="all">All</option>
        </select>
        <button class="a-btn" @click="load"><i class="fa-solid fa-rotate"></i></button>
      </div>
    </div>

    <div v-if="loading" class="a-skel" style="height: 200px"></div>

    <div v-else class="a-grid" style="gap: 0.8rem">
      <article v-for="c in items" :key="c.id" class="a-card" style="padding: 1rem 1.15rem">
        <div style="display: flex; gap: 0.7rem; align-items: flex-start">
          <span class="adm-avatar" style="flex-shrink: 0">{{ (c.name[0] || "?").toUpperCase() }}</span>
          <div style="flex: 1; min-width: 0">
            <div style="display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap">
              <b>{{ c.name }}</b>
              <span class="a-badge" :class="badge(c.status)">{{ c.status }}</span>
              <span class="a-small a-muted">on <code>/post/{{ c.post_slug }}</code></span>
              <span class="a-small a-muted" style="margin-left: auto">{{ new Date(c.created_at).toLocaleString() }}</span>
            </div>
            <p class="a-small" style="margin-top: 0.35rem; white-space: pre-wrap">{{ c.body }}</p>
            <div style="display: flex; gap: 0.4rem; margin-top: 0.6rem; flex-wrap: wrap">
              <button v-if="c.status !== 'approved'" class="a-btn sm primary" @click="moderate(c, 'approved')"><i class="fa-solid fa-check"></i> Approve</button>
              <button v-if="c.status !== 'spam'" class="a-btn sm" @click="moderate(c, 'spam')"><i class="fa-solid fa-ban"></i> Spam</button>
              <a v-if="c.email" class="a-btn sm" :href="`mailto:${c.email}`"><i class="fa-solid fa-reply"></i> Reply</a>
              <button class="a-btn sm danger" @click="remove(c)"><i class="fa-solid fa-trash"></i></button>
            </div>
          </div>
        </div>
      </article>

      <div v-if="!items.length" class="a-card a-empty">
        <i class="fa-regular fa-comments"></i>
        <b>Nothing here</b>
        <p class="a-small">No {{ filter === "all" ? "" : filter }} comments.</p>
      </div>
    </div>
  </div>
</template>
