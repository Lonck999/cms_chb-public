<script setup>
import { usePreview } from "@/stores/Preview";
import { storeToRefs } from "pinia";
import { computed, ref, watchEffect } from "vue";

const props = defineProps({
  currentUnitId: Number,
  news: { type: Boolean, default: false },
  lastBread: { type: String, default: "" },
});

// store -------
const store_preview = usePreview();
const { data_getNavbar } = storeToRefs(store_preview);

const data_source = ref([]);
watchEffect(() => {
  if (data_getNavbar.value?.navigationBarUnits?.length) {
    breadInitial();
  } else {
    data_source.value = [];
  }
});

function breadInitial() {
  if (!props.currentUnitId) return;
  data_source.value = [];
  const current = data_getNavbar.value?.navigationBarUnits?.find(
    (item) => item.unitId === props.currentUnitId
  );

  data_source.value.unshift(current);
  breadTrans(current.unitParentId);
}

function breadTrans(unitParentId) {
  const lvZ = data_getNavbar.value?.navigationBarUnits?.find(
    (item) => item.unitId === unitParentId
  );

  if (lvZ) {
    data_source.value.unshift(lvZ);
    breadTrans(lvZ.unitParentId);
  }
}
</script>

<template>
  <ul class="bread_list">
    <li>首頁</li>
    <template v-if="!!data_source.length">
      <li v-for="bread in data_source" :key="bread.unitId">
        {{ bread.unitName_CN }}
      </li>
    </template>
    <li v-if="props.news">最新消息</li>
    <li v-if="props.lastBread">{{ props.lastBread }}</li>
  </ul>
</template>

<style lang="scss" scoped>
@use "@/assets/style/webVariables.scss" as *;

.bread_list {
  display: flex;
  font-size: 0.75rem;
  color: $gray_600;
  margin-bottom: 1.5rem;

  > li + li {
    &::before {
      content: "/";
      margin: 0 0.25rem;
    }
  }
}
</style>
