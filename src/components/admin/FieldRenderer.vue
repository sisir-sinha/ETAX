<script setup>
import { ref } from "vue";
import IconPicker from "./IconPicker.vue";
import MediaPicker from "./MediaPicker.vue";

/* Renders the editor input for one schema field. Supports nested groups
   (dot paths), lists of scalars, lists of pairs, lists of objects and image
   fields backed by the media library. */

const props = defineProps({
  field: { type: Object, required: true },
  modelValue: { default: null },
});
const emit = defineEmits(["update:modelValue"]);

const pickerOpen = ref(false);

const set = (v) => emit("update:modelValue", v);

/* ---- list helpers ---- */
function addScalar() {
  set([...(Array.isArray(props.modelValue) ? props.modelValue : []), ""]);
}
function addPair() {
  set([...(props.modelValue || []), ["", ""]]);
}
function addObject() {
  const blank = {};
  (props.field.itemFields || []).forEach((f) => {
    blank[f.key] = f.type === "number" ? 0 : f.type === "checkbox" ? true : "";
  });
  set([...(props.modelValue || []), blank]);
}
function removeAt(i) {
  const arr = [...(props.modelValue || [])];
  arr.splice(i, 1);
  set(arr);
}
function updateAt(i, v) {
  const arr = [...(props.modelValue || [])];
  arr[i] = v;
  set(arr);
}
function updatePair(i, idx, v) {
  const arr = [...(props.modelValue || [])];
  const pair = [...(arr[i] || ["", ""])];
  pair[idx] = v;
  arr[i] = pair;
  set(arr);
}
function updateObject(i, key, v) {
  const arr = [...(props.modelValue || [])];
  arr[i] = { ...(arr[i] || {}), [key]: v };
  set(arr);
}
function move(i, dir) {
  const arr = [...(props.modelValue || [])];
  const j = i + dir;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
  set(arr);
}

const text = (v) => (Array.isArray(v) ? "" : v ?? "");
</script>

<template>
  <!-- icon -->
  <IconPicker
    v-if="field.type === 'icon'"
    :label="field.label"
    :model-value="text(modelValue)"
    @update:model-value="set"
  />

  <!-- image -->
  <div v-else-if="field.type === 'image'" class="a-field">
    <label>{{ field.label }}</label>
    <div style="display: flex; gap: 0.6rem; align-items: center">
      <div
        style="width: 64px; height: 48px; border-radius: 8px; overflow: hidden; background: var(--a-surface-2); border: 1px solid var(--a-line); flex-shrink: 0"
      >
        <img v-if="modelValue" :src="modelValue" alt="" style="width: 100%; height: 100%; object-fit: cover" />
      </div>
      <input
        class="a-input"
        :value="text(modelValue)"
        :placeholder="field.placeholder || '/images/service1.jpg'"
        @input="set($event.target.value)"
      />
      <button type="button" class="a-btn sm" @click="pickerOpen = true">
        <i class="fa-regular fa-images"></i> Browse
      </button>
    </div>
    <p v-if="field.hint" class="hint">{{ field.hint }}</p>
    <MediaPicker :open="pickerOpen" :title="field.label" @close="pickerOpen = false" @pick="(u) => { set(u); pickerOpen = false }" />
  </div>

  <!-- textarea -->
  <div v-else-if="field.type === 'textarea'" class="a-field" :class="{ full: field.full }">
    <label>{{ field.label }}</label>
    <textarea
      class="a-textarea"
      :rows="field.rows || 4"
      :value="text(modelValue)"
      :placeholder="field.placeholder"
      @input="set($event.target.value)"
    ></textarea>
    <p v-if="field.hint" class="hint">{{ field.hint }}</p>
  </div>

  <!-- select -->
  <div v-else-if="field.type === 'select'" class="a-field">
    <label>{{ field.label }}</label>
    <select class="a-select" :value="text(modelValue)" @change="set($event.target.value)">
      <option v-for="o in field.options" :key="o" :value="o">{{ o }}</option>
    </select>
  </div>

  <!-- checkbox -->
  <div v-else-if="field.type === 'checkbox'" class="a-field">
    <label style="display: flex; align-items: center; gap: 0.55rem">
      <input type="checkbox" :checked="Boolean(modelValue)" @change="set($event.target.checked)" />
      {{ field.label }}
    </label>
    <p v-if="field.hint" class="hint">{{ field.hint }}</p>
  </div>

  <!-- number -->
  <div v-else-if="field.type === 'number'" class="a-field">
    <label>{{ field.label }}</label>
    <input
      class="a-input"
      type="number"
      :value="text(modelValue)"
      :min="field.min"
      :max="field.max"
      @input="set($event.target.value === '' ? '' : Number($event.target.value))"
    />
    <p v-if="field.hint" class="hint">{{ field.hint }}</p>
  </div>

  <!-- list of text -->
  <div v-else-if="field.type === 'list'" class="a-field full">
    <label>{{ field.label }}</label>
    <div v-for="(v, i) in modelValue || []" :key="i" style="display: flex; gap: 0.4rem; margin-bottom: 0.4rem">
      <input class="a-input" :value="v" @input="updateAt(i, $event.target.value)" />
      <button type="button" class="a-btn sm danger" @click="removeAt(i)"><i class="fa-solid fa-trash"></i></button>
      <button type="button" class="a-btn sm" @click="move(i, -1)" :disabled="i === 0"><i class="fa-solid fa-arrow-up"></i></button>
      <button type="button" class="a-btn sm" @click="move(i, 1)" :disabled="i === (modelValue || []).length - 1"><i class="fa-solid fa-arrow-down"></i></button>
    </div>
    <button type="button" class="a-btn sm" @click="addScalar"><i class="fa-solid fa-plus"></i> Add item</button>
    <p v-if="field.hint" class="hint">{{ field.hint }}</p>
  </div>

  <!-- list of [label, value] pairs (e.g. result tiles, performance bars) -->
  <div v-else-if="field.type === 'pairs'" class="a-field full">
    <label>{{ field.label }}</label>
    <div
      v-for="(pair, i) in modelValue || []"
      :key="i"
      style="display: grid; grid-template-columns: 1fr 1fr auto auto; gap: 0.4rem; margin-bottom: 0.4rem"
    >
      <input class="a-input" :value="pair[0]" :placeholder="field.labels?.[0] || 'Label'" @input="updatePair(i, 0, $event.target.value)" />
      <input class="a-input" :value="pair[1]" :placeholder="field.labels?.[1] || 'Value'" @input="updatePair(i, 1, $event.target.value)" />
      <button type="button" class="a-btn sm danger" @click="removeAt(i)"><i class="fa-solid fa-trash"></i></button>
      <button type="button" class="a-btn sm" @click="move(i, -1)" :disabled="i === 0"><i class="fa-solid fa-arrow-up"></i></button>
    </div>
    <button type="button" class="a-btn sm" @click="addPair"><i class="fa-solid fa-plus"></i> Add row</button>
    <p v-if="field.hint" class="hint">{{ field.hint }}</p>
  </div>

  <!-- list of objects -->
  <div v-else-if="field.type === 'objects'" class="a-field full">
    <label>{{ field.label }}</label>
    <div
      v-for="(obj, i) in modelValue || []"
      :key="i"
      class="a-card"
      style="padding: 0.8rem; margin-bottom: 0.6rem; box-shadow: none; background: var(--a-surface-2)"
    >
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem">
        <b class="a-small">#{{ i + 1 }}</b>
        <div style="display: flex; gap: 0.3rem">
          <button type="button" class="a-btn sm" @click="move(i, -1)" :disabled="i === 0"><i class="fa-solid fa-arrow-up"></i></button>
          <button type="button" class="a-btn sm" @click="move(i, 1)" :disabled="i === (modelValue || []).length - 1"><i class="fa-solid fa-arrow-down"></i></button>
          <button type="button" class="a-btn sm danger" @click="removeAt(i)"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
      <div class="a-form-grid">
        <div v-for="sub in field.itemFields" :key="sub.key" :class="{ full: sub.full }">
          <label class="a-small a-strong" style="display: block; margin-bottom: 0.2rem">{{ sub.label }}</label>
          <input
            v-if="sub.type === 'checkbox'"
            type="checkbox"
            :checked="Boolean(obj[sub.key])"
            @change="updateObject(i, sub.key, $event.target.checked)"
          />
          <textarea
            v-else-if="sub.type === 'textarea'"
            class="a-textarea"
            rows="2"
            :value="obj[sub.key]"
            @input="updateObject(i, sub.key, $event.target.value)"
          ></textarea>
          <input
            v-else
            class="a-input"
            :type="sub.type === 'number' ? 'number' : 'text'"
            :value="obj[sub.key]"
            @input="updateObject(i, sub.key, sub.type === 'number' ? Number($event.target.value) : $event.target.value)"
          />
        </div>
      </div>
    </div>
    <button type="button" class="a-btn sm" @click="addObject"><i class="fa-solid fa-plus"></i> Add entry</button>
  </div>

  <!-- default: single-line text -->
  <div v-else class="a-field" :class="{ full: field.full }">
    <label>{{ field.label }}</label>
    <input
      class="a-input"
      :value="text(modelValue)"
      :placeholder="field.placeholder"
      @input="set($event.target.value)"
    />
    <p v-if="field.hint" class="hint">{{ field.hint }}</p>
  </div>
</template>
