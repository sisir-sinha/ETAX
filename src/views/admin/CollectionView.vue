<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { schemas, blankItem } from "../../lib/schemas";
import { listContent, createContent, updateContent, deleteContent, reorderContent } from "../../lib/api";
import { slugify } from "../../lib/validate";
import { notify, notifyError, confirmDialog } from "../../components/admin/ui";
import FieldRenderer from "../../components/admin/FieldRenderer.vue";

const route = useRoute();
const router = useRouter();

const collection = computed(() => String(route.params.collection || "services"));
const schema = computed(() => schemas[collection.value]);

const rows = ref([]);
const loading = ref(true);
const statusFilter = ref("all");
const search = ref("");
const count = ref(0);
const page = ref(0);
const PAGE = 25;

/* ---------------- editor state ---------------- */
const editing = ref(null); // { id?, slug, title, data, status, sort_order }
const saving = ref(false);
const errors = ref({});

async function load() {
  loading.value = true;
  try {
    const res = await listContent({
      collection: collection.value,
      status: statusFilter.value,
      search: search.value.trim() || undefined,
      from: page.value * PAGE,
      to: page.value * PAGE + PAGE - 1,
    });
    rows.value = res.rows;
    count.value = res.count;
  } catch (e) {
    notifyError(e);
  } finally {
    loading.value = false;
  }
}

watch([collection, statusFilter, page], load);
watch(collection, () => {
  page.value = 0;
  editing.value = null;
});
let searchTimer;
watch(search, () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    page.value = 0;
    load();
  }, 300);
});

onMounted(load);

/* ---------------- editing ---------------- */
function openNew() {
  const item = blankItem(collection.value);
  editing.value = {
    id: null,
    slug: "",
    title: "",
    status: "draft",
    sort_order: rows.value.length,
    data: item,
  };
  errors.value = {};
}

function openEdit(row) {
  editing.value = {
    id: row.id,
    slug: row.slug,
    title: row.title || "",
    status: row.status,
    sort_order: row.sort_order,
    data: JSON.parse(JSON.stringify(row.data || {})),
  };
  errors.value = {};
}

function closeEditor() {
  editing.value = null;
  errors.value = {};
}

/* Keep slug/title in sync while creating a new item. */
watch(
  () => editing.value?.data,
  (data) => {
    if (!editing.value || editing.value.id || !data) return;
    const from = schema.value.slugFrom;
    if (data[from] && !editing.value.slugManual) {
      editing.value.slug = slugify(data[from]);
      const titleFrom = schema.value.titleFrom || from;
      editing.value.title = data[titleFrom] || "";
    }
  },
  { deep: true }
);

function validate() {
  const e = {};
  const data = editing.value.data;
  if (!data[schema.value.slugFrom]) e._ = `${schema.value.fields[0].label} is required.`;
  if (!editing.value.slug) e.slug = "A slug is required (generate it from the title).";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(editing.value.slug))
    e.slug = "Use lowercase letters, numbers and single dashes only.";
  errors.value = e;
  return Object.keys(e).length === 0;
}

async function save() {
  if (!validate()) return;
  saving.value = true;
  try {
    // The slug lives in both the indexed column and inside `data`.
    editing.value.data.slug = editing.value.slug;
    const payload = {
      collection: collection.value,
      slug: editing.value.slug,
      title: editing.value.title || editing.value.slug,
      data: editing.value.data,
      status: editing.value.status,
      sort_order: Number(editing.value.sort_order) || 0,
    };
    if (editing.value.id) {
      await updateContent(editing.value.id, payload);
      notify("Saved — the website is updated.");
    } else {
      await createContent(payload);
      notify("Created.");
    }
    closeEditor();
    await load();
  } catch (e) {
    notifyError(e);
  } finally {
    saving.value = false;
  }
}

async function remove(row) {
  const ok = await confirmDialog({
    title: "Delete this item?",
    body: `“${row.title || row.slug}” will be permanently removed from ${schema.value.label.toLowerCase()}. This cannot be undone.`,
    danger: true,
    label: "Delete",
  });
  if (!ok) return;
  try {
    await deleteContent(row.id);
    notify("Deleted.", "info");
    if (editing.value?.id === row.id) closeEditor();
    await load();
  } catch (e) {
    notifyError(e);
  }
}

async function toggleStatus(row) {
  const next = row.status === "published" ? "draft" : "published";
  try {
    await updateContent(row.id, { status: next });
    row.status = next;
    notify(next === "published" ? "Published — live now." : "Moved to draft (hidden from the site).", "info");
  } catch (e) {
    notifyError(e);
  }
}

async function move(row, dir) {
  const i = rows.value.findIndex((r) => r.id === row.id);
  const j = i + dir;
  if (j < 0 || j >= rows.value.length) return;
  const a = rows.value[i];
  const b = rows.value[j];
  const [sa, sb] = [a.sort_order, b.sort_order];
  try {
    await reorderContent([
      { id: a.id, sort_order: sb },
      { id: b.id, sort_order: sa },
    ]);
    await load();
  } catch (e) {
    notifyError(e);
  }
}

const totalPages = computed(() => Math.max(1, Math.ceil(count.value / PAGE)));

function excerpt(row) {
  const d = row.data || {};
  return d.short || d.excerpt || d.text || d.bio || d.address || d.role || "";
}
</script>

<template>
  <div>
    <div class="a-page-head">
      <div>
        <h1>{{ schema?.label || collection }}</h1>
        <p>{{ schema?.description }}</p>
      </div>
      <div class="a-actions">
        <RouterLink to="/dashboard/content" class="a-btn ghost sm"><i class="fa-solid fa-arrow-left"></i> All content</RouterLink>
        <button class="a-btn primary" @click="openNew"><i class="fa-solid fa-plus"></i> New {{ schema?.singular?.toLowerCase() }}</button>
      </div>
    </div>

    <div class="a-card">
      <div class="a-toolbar">
        <div class="a-search">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input v-model="search" class="a-input" placeholder="Search title or slug…" />
        </div>
        <select v-model="statusFilter" class="a-select">
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <span class="a-small a-muted" style="margin-left: auto">{{ count }} item{{ count === 1 ? "" : "s" }}</span>
        <button class="a-btn sm" @click="load"><i class="fa-solid fa-rotate"></i></button>
      </div>

      <div v-if="loading" class="a-card-body"><div class="a-skel" style="height: 120px"></div></div>

      <div v-else class="a-table-wrap">
        <table class="a-table">
          <thead>
            <tr>
              <th style="width: 46px"></th>
              <th>Title</th>
              <th>Slug</th>
              <th>Status</th>
              <th>Updated</th>
              <th style="text-align: right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in rows" :key="row.id">
              <td>
                <div style="display: flex; flex-direction: column">
                  <button class="a-btn ghost sm" style="padding: 0 0.2rem" :disabled="i === 0" @click="move(row, -1)">
                    <i class="fa-solid fa-caret-up"></i>
                  </button>
                  <button class="a-btn ghost sm" style="padding: 0 0.2rem" :disabled="i === rows.length - 1" @click="move(row, 1)">
                    <i class="fa-solid fa-caret-down"></i>
                  </button>
                </div>
              </td>
              <td>
                <b>{{ row.title || "(untitled)" }}</b>
                <div class="a-small a-muted a-truncate">{{ excerpt(row) }}</div>
              </td>
              <td><code class="a-small" style="color: var(--a-muted)">/{{ row.slug }}</code></td>
              <td>
                <button class="a-badge" :class="row.status === 'published' ? 'ok' : row.status === 'draft' ? 'warn' : 'muted'" @click="toggleStatus(row)" style="cursor: pointer; border: 0">
                  <i :class="row.status === 'published' ? 'fa-solid fa-circle-dot' : 'fa-regular fa-circle'"></i>
                  {{ row.status }}
                </button>
              </td>
              <td class="a-small a-muted">{{ new Date(row.updated_at).toLocaleDateString() }}</td>
              <td style="text-align: right; white-space: nowrap">
                <button class="a-btn sm" @click="openEdit(row)"><i class="fa-solid fa-pen"></i> Edit</button>
                <button class="a-btn sm danger" @click="remove(row)"><i class="fa-solid fa-trash"></i></button>
              </td>
            </tr>
            <tr v-if="!rows.length">
              <td colspan="6">
                <div class="a-empty">
                  <i class="fa-regular fa-folder-open"></i>
                  <b>No {{ schema?.label.toLowerCase() }} yet</b>
                  <p class="a-small">Create the first one — it appears on the website as soon as it is published.</p>
                  <button class="a-btn primary sm" style="margin-top: 0.7rem" @click="openNew">
                    <i class="fa-solid fa-plus"></i> Add {{ schema?.singular.toLowerCase() }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="a-pager">
        <span>Page {{ page + 1 }} of {{ totalPages }}</span>
        <div style="display: flex; gap: 0.4rem">
          <button class="a-btn sm" :disabled="page === 0" @click="page--"><i class="fa-solid fa-chevron-left"></i> Prev</button>
          <button class="a-btn sm" :disabled="page + 1 >= totalPages" @click="page++">Next <i class="fa-solid fa-chevron-right"></i></button>
        </div>
      </div>
    </div>

    <!-- ---------------- editor modal ---------------- -->
    <div v-if="editing" class="a-modal">
      <div class="a-modal-scrim" @click="closeEditor"></div>
      <div class="a-modal-card wide">
        <div class="a-modal-head">
          <div>
            <h3>{{ editing.id ? "Edit" : "New" }} {{ schema?.singular.toLowerCase() }}</h3>
            <p class="a-small a-muted">{{ schema?.label }}</p>
          </div>
          <button class="a-btn ghost sm" @click="closeEditor"><i class="fa-solid fa-xmark"></i></button>
        </div>

        <div class="a-modal-body">
          <div v-if="errors._" class="a-alert error"><i class="fa-solid fa-circle-exclamation"></i> {{ errors._ }}</div>

          <div class="a-form-grid">
            <div class="a-field">
              <label>URL slug</label>
              <input
                v-model="editing.slug"
                class="a-input"
                :class="{ err: errors.slug }"
                placeholder="vat-consultancy"
                @input="editing.slugManual = true; editing.slug = slugify(editing.slug)"
              />
              <p v-if="errors.slug" class="err">{{ errors.slug }}</p>
              <p v-else class="hint">Must be unique. Changing it changes the public URL.</p>
            </div>

            <div class="a-field">
              <label>Status</label>
              <select v-model="editing.status" class="a-select">
                <option value="published">Published (live)</option>
                <option value="draft">Draft (hidden)</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div class="a-field">
              <label>Display order</label>
              <input v-model.number="editing.sort_order" class="a-input" type="number" min="0" />
            </div>

            <div class="a-field">
              <label>List label</label>
              <input v-model="editing.title" class="a-input" placeholder="Shown in the dashboard list" />
            </div>

            <div class="full" style="border-top: 1px solid var(--a-line); margin: 0.4rem 0 0.9rem"></div>

            <template v-for="field in schema.fields" :key="field.key">
              <FieldRenderer
                :field="field"
                v-model="editing.data[field.key]"
                :class="{ full: field.full }"
              />
            </template>
          </div>
        </div>

        <div class="a-modal-foot">
          <span class="a-small a-muted" style="margin-right: auto">Saved items appear on the site immediately.</span>
          <button class="a-btn" @click="closeEditor">Cancel</button>
          <button class="a-btn primary" :disabled="saving" @click="save">
            <i v-if="saving" class="fa-solid fa-circle-notch fa-spin"></i>
            <i v-else class="fa-solid fa-floppy-disk"></i>
            {{ saving ? "Saving…" : "Save & publish" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
