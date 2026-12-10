<script setup>
import SvgImg from "@/components/Svg.vue";
import { ref, computed, watch } from "vue";
const props = defineProps({
  currentPage: {
    type: Number,
    default: 1,
  },
  pageSize: {
    type: Number,
    default: 10,
  },
  totalCount: {
    type: Number,
    default: 1,
  },
  refresh: {
    type: Function,
  },
  isStopRefresh: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(["pageSizeChange", "pageChange"]);

const selectPage = ref(props.pageSize);
watch(props, (i) => {
  selectPage.value = props.pageSize;
});

const pageSizeChange = async () => {
  emit("pageSizeChange", Number(selectPage.value));
  if(!props.isStopRefresh) props.refresh();
};

const pageChange = async (pagePN) => {
  emit("pageChange", pagePN);
  if(!props.isStopRefresh) props.refresh();
};

const pageRangeBefore = computed(() => {
  return props.currentPage * props.pageSize - props.pageSize + 1;
});

const pageRangeAfter = computed(() => {
  if (props.totalCount < props.currentPage * props.pageSize) {
    return props.totalCount;
  } else {
    return props.currentPage * props.pageSize;
  }
});
</script>
<template>
  <div class="pageBox" v-show="!!props.totalCount">
    <div class="now">
      每頁顯示筆數
      <div class="selectBox">
        <label>
          <select v-model="selectPage" @change="pageSizeChange()">
            <option value="10">10</option>
            <option value="15">15</option>
            <option value="20">20</option>
          </select>
          <b><SvgImg name="rightArrow"></SvgImg></b>
        </label>
      </div>
      筆
    </div>
    <div class="arrow">
      {{ props.totalCount }} 筆中的 {{ pageRangeBefore }}-{{ pageRangeAfter }}
      筆
      <router-link
        to=""
        title="上一頁"
        class="prev"
        :class="{
          lock: props.currentPage == 1,
        }"
        @click="pageChange(currentPage - 1)"
      >
        <SvgImg name="rightArrow"></SvgImg>
      </router-link>
      <router-link
        to=""
        title="下一頁"
        class="next"
        :class="{
          lock: props.totalCount <= props.currentPage * props.pageSize,
        }"
        @click="pageChange(currentPage + 1)"
      >
        <SvgImg name="rightArrow"></SvgImg>
      </router-link>
    </div>
  </div>
</template>
