<script setup>
import { ref } from "vue";

const props = defineProps({
  level: {
    type: String,
    default: "lv1",
  },
});
defineEmits(["lv1Add", "lv2Add", "lv3Add", "lv4Add"]);

const data_addOption_lv1 = ref([
  { id: 1, value: "插入內文模組", addItem: "content" },
  { id: 2, value: "插入連結模組", addItem: "link" },
  { id: 3, value: "插入圖片模組", addItem: "img" },
  { id: 4, value: "插入文件下載", addItem: "file" },
  { id: 5, value: "插入表格模組", addItem: "table" },
  { id: 6, value: "新增空白區塊", addItem: "bullet" },
  // { id: 7, value: "新增子層模組" },
]);

const data_addOption_lv2 = ref([
  { id: 1, value: "插入內文模組", addItem: "content" },
  { id: 2, value: "插入連結模組", addItem: "link" },
  { id: 3, value: "插入圖片模組", addItem: "img" },
  { id: 4, value: "插入文件下載", addItem: "file" },
  { id: 5, value: "插入表格模組", addItem: "table" },
  { id: 7, value: "新增階層二", addItem: "subBullet" },
]);

const data_addOption_lv3 = ref([
  { id: 1, value: "插入內文模組", addItem: "content" },
  { id: 2, value: "插入連結模組", addItem: "link" },
  { id: 3, value: "插入圖片模組", addItem: "img" },
  { id: 4, value: "插入文件下載", addItem: "file" },
  { id: 5, value: "插入表格模組", addItem: "table" },
]);

const data_addOption_lv3d5 = ref([
  { id: 1, value: "插入內文模組", addItem: "content" },
  { id: 2, value: "插入連結模組", addItem: "link" },
  { id: 3, value: "插入圖片模組", addItem: "img" },
  { id: 4, value: "插入文件下載", addItem: "file" },
  { id: 5, value: "插入表格模組", addItem: "table" },
  { id: 7, value: "新增階層三", addItem: "subBullet" },
]);

const data_addOption_lv4 = ref([
  { id: 7, value: "新增編輯器", addItem: "edit" },
]);
</script>

<template>
  <ul class="option_list">
    <template v-if="level === 'lv1'">
      <li
        v-for="opt in data_addOption_lv1"
        :key="opt.id"
        class="option"
        @click="$emit('lv1Add', opt.addItem)"
      >
        {{ opt.value }}
      </li>
    </template>

    <template v-else-if="level === 'lv2'">
      <li
        v-for="opt in data_addOption_lv2"
        :key="opt.id"
        class="option"
        @click="$emit('lv2Add', opt.addItem)"
      >
        {{ opt.value }}
      </li>
    </template>

    <template v-else-if="level === 'lv3'">
      <li
        v-for="opt in data_addOption_lv3"
        :key="opt.id"
        class="option"
        @click="$emit('lv3Add', opt.addItem)"
      >
        {{ opt.value }}
      </li>
    </template>

    <template v-else-if="level === 'lv3d5'">
      <li
        v-for="opt in data_addOption_lv3d5"
        :key="opt.id"
        class="option"
        @click="$emit('lv3Add', opt.addItem)"
      >
        {{ opt.value }}
      </li>
    </template>

    <template v-else-if="level === 'lv4'">
      <li
        v-for="opt in data_addOption_lv4"
        :key="opt.id"
        class="option"
        @click="$emit('lv4Add', opt.addItem)"
      >
        {{ opt.value }}
      </li>
    </template>
  </ul>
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
