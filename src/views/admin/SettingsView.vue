<script setup>
import { ref, reactive, onMounted } from "vue";
import { getSettings, saveSettings } from "../../lib/api";
import { settingsSchema } from "../../lib/schemas";
import { loadSiteContent, source as contentSource, site } from "../../stores/site";
import { notify, notifyError } from "../../components/admin/ui";
import FieldRenderer from "../../components/admin/FieldRenderer.vue";

const data = reactive({});
const loading = ref(true);
const saving = ref(false);
const dirty = ref(false);

async function load() {
  loading.value = true;
  try {
    const current = await getSettings();
    const defaults = JSON.parse(JSON.stringify(site));
    Object.keys({ ...defaults, ...current }).forEach((k) => (data[k] = current[k] ?? defaults[k]));
  } catch (e) {
    notifyError(e);
  } finally {
    loading.value = false;
  }
}

async function save() {
  saving.value = true;
  try {
    await saveSettings({ ...data });
    notify("Settings saved — they apply across the site.");
    dirty.value = false;
    await loadSiteContent({ force: true });
  } catch (e) {
    notifyError(e);
  } finally {
    saving.value = false;
  }
}

function markDirty() {
  dirty.value = true;
}

onMounted(load);
</script>

<template>
  <div>
    <div class="a-page-head">
      <div>
        <h1>Site settings</h1>
        <p>Control homepage sections, navigation, What-do-we-do copy, calculator rules, business details, footer content and social links.</p>
      </div>
      <div class="a-actions">
        <span v-if="contentSource === 'defaults'" class="a-badge warn"><i class="fa-solid fa-triangle-exclamation"></i> Using bundled defaults</span>
        <button class="a-btn primary" :disabled="saving || loading" @click="save">
          <i v-if="saving" class="fa-solid fa-circle-notch fa-spin"></i>
          <i v-else class="fa-solid fa-floppy-disk"></i>
          {{ dirty ? "Save changes" : "Save" }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="a-skel" style="height: 260px"></div>

    <form v-else class="a-grid" style="gap: 1.1rem" @input="markDirty" @submit.prevent="save">
      <section v-for="group in settingsSchema" :key="group.group" class="a-card">
        <div class="a-card-head"><h3>{{ group.group }}</h3></div>
        <div class="a-card-body">
          <div class="a-form-grid">
            <FieldRenderer
              v-for="field in group.fields"
              :key="field.key"
              :field="field"
              v-model="data[field.key]"
              :class="{ full: field.full }"
            />
          </div>
        </div>
      </section>

      <div style="display: flex; justify-content: flex-end; gap: 0.5rem">
        <button type="submit" class="a-btn primary" :disabled="saving">
          <i class="fa-solid fa-floppy-disk"></i> {{ saving ? "Saving…" : "Save all settings" }}
        </button>
      </div>
    </form>
  </div>
</template>
