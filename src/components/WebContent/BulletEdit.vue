<script setup>
import { ref, watchEffect, computed, onMounted } from "vue";
import CKEditor_LiteLv4Table from "@/components/editor/CKEditor_LiteLv4Table.vue";

import Icons from "@/components/icons/Icons.vue";
import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";

import BulletSubList from "@/components/WebContent/BulletSubList.vue";
import BulletAddDropdown from "@/components/WebContent/BulletAddDropdown.vue";

const props = defineProps({
  data_model: Object,
  level: String,
  disabled: Boolean,
});

const emit = defineEmits([
  "lv4Add",
  "lv4Delete",
]);


watchEffect(() => {});

const editorTrans = (dataSrc, dataStore, target) => {
  if (typeof dataSrc !== "string") return;
  dataStore[target] = dataSrc;
};
</script>

<template>
  <!-- {{ data_model }} -->
  <CKEditor_LiteLv4Table
    :modelValue="data_model.editorContent"
    @update:modelValue="
      (newValue) => editorTrans(newValue, data_model, 'editorContent')
    "
  />
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped src="@/assets/style/model_bullet.scss"></style>
<style lang="scss" scoped></style>
