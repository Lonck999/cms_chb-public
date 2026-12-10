<script setup>
import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";
import Icons from "@/components/icons/Icons.vue";

const props = defineProps({
  data_model: Object,
  dropdown_link: Array,
});

defineEmits(["delete"]);
</script>

<template>
  <LiModel_UI
    :afterSpace="data_model.afterSpace"
    @afterSpace="(value) => (data_model.afterSpace = value)"
    @delete="$emit('delete')"
  >
    <template #modelTitle>連結模組</template>

    <template #default>
      <div class="selectBox">
        <label>
          <select v-model="data_model.linkType">
            <option
              v-for="item in dropdown_link"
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

      <div class="sub_block">
        <p class="ssTitle">顯示名稱</p>
        <label class="textType">
          <input v-model="data_model.linkName" type="text" placeholder="連結" />
        </label>
      </div>

      <div class="sub_block">
        <p class="ssTitle">Link</p>
        <label class="textType">
          <input v-model="data_model.link" type="text" placeholder="URL" />
        </label>
      </div>
    </template>
  </LiModel_UI>
</template>
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
