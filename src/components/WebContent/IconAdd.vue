<script setup>
import { ref } from "vue";
import BulletAddDropdown from "@/components/WebContent/BulletAddDropdown.vue";

const props = defineProps({
  level: {
    type: String,
    default: "lv1",
  },
});
const emit = defineEmits(["lv1Add", "lv2Add"]);

const data_addOption_lv1 = ref([
  { id: 1, value: "插入內文模組" },
  { id: 2, value: "插入連結模組" },
  { id: 3, value: "插入圖片模組" },
  { id: 4, value: "插入文件下載" },
  { id: 5, value: "插入表格模組" },
  { id: 6, value: "新增空白區塊" },
  // { id: 7, value: "新增子層模組" },
]);

const data_addOption_lv2 = ref([
  { id: 1, value: "插入內文模組" },
  { id: 2, value: "插入連結模組" },
  { id: 3, value: "插入圖片模組" },
  { id: 4, value: "插入文件下載" },
  { id: 5, value: "插入表格模組" },
  { id: 7, value: "新增子層模組" },
]);
</script>

<template>
  <VMenu :triggers="['click']" :popperTriggers="['click']" placement="bottom">
    <Icons
      name="plus_circle"
      class="circle c_add"
      @click="lv1Add(data_bulletList, group_index)"
    />

    <template #popper>
      <BulletAddDropdown />
    </template>
  </VMenu>
</template>

<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

.option_list {
  // border: 1px solid red;
  border-radius: 0.25rem;

  .option {
    padding: 0.375rem 0.5rem;
    font-size: 0.875rem;
    color: $darkLight;
    cursor: pointer;
    transition: color 0.2s, background-color 0.2s;

    &:hover {
      color: $darkDeep;
      // font-weight: 500;
      background-color: $gray_200;
      background-color: $grayEEE;
    }
  }
}
</style>
