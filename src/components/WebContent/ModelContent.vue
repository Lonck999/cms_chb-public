<script setup>
import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";
import CKEditor_Lite from "@/components/editor/CKEditor_Lite.vue";
import Icons from "@/components/icons/Icons.vue";

const props = defineProps({
  data_model: Object,
  dropdown_content: Array,
});

defineEmits(["delete"]);
const editorTrans = (dataSrc, dataStore, target) => {
  if (typeof dataSrc !== "string") return;
  dataStore[target] = dataSrc;
};
</script>

<template>
  <LiModel_UI
    dropdown
    minHeight="16rem"
    dropdownSec="1s"
    :showDropdown="data_model.showDropdown"
    :afterSpace="data_model.afterSpace"
    @afterSpace="(value) => (data_model.afterSpace = value)"
    @delete="$emit('delete')"
    @showDropdown="(value) => (data_model.showDropdown = value)"
  >
    <template #modelTitle>內文模組</template>

    <template #default>
      <div class="selectBox">
        <label>
          <select v-model="data_model.contentType">
            <option
              v-for="item in dropdown_content"
              :key="item.value"
              :value="item.value"
            >
              {{ item.name }}
              <span class="selectNull">{{ item.info }}</span>
            </option>
          </select>
          <b><Icons name="rightArrow" /></b>
        </label>
      </div>

      <CKEditor_Lite
        :modelValue="data_model.content"
        @update:modelValue="
          (newValue) => editorTrans(newValue, data_model, 'content')
        "
      />
    </template>
  </LiModel_UI>
</template>
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped>
// editorBox-grid
// model-minHeight
:deep(.model_box) {
  &.showDropdown {
    .ck-content {
      // grid-template-rows: 1fr;
      // transition: grid-template-rows 0.25s;
    }
  }

  .ck-content {
    // display: grid;
    // grid-template-rows: 6rem;
    // min-height: unset;
    // transition: grid-template-rows 1.5s;
  }
}
</style>
