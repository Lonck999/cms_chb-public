<script setup>
import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";
import Icons from "@/components/icons/Icons.vue";

const props = defineProps({
  data_model: Object,
  dropdown_title: Array,
});

defineEmits(["delete"]);
</script>

<template>
  <LiModel_UI
    :afterSpace="data_model.afterSpace"
    @afterSpace="(value) => (data_model.afterSpace = value)"
    @delete="$emit('delete')"
  >
    <template #modelTitle> 標題模組 </template>

    <template #default>
      <div class="selectBox">
        <label>
          <select v-model="data_model.titleType">
            <option
              v-for="item in dropdown_title"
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

      <label class="textType">
        <input type="text" placeholder="標題名稱" v-model="data_model.title" />
        <!-- @input="$emit('title', $event.target.value)" -->
      </label>
    </template>
  </LiModel_UI>
</template>
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
