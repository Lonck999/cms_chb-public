<script setup>
import { ref, computed, onMounted, onUnmounted, watchEffect } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useStructure } from "@/stores/Structure";
import { useCommonData } from "@/stores/common";
import { useGeneralStore } from "@/stores/General.js";
import { useBehaviorStore } from "@/stores/Behavior";
// import { useMenuData } from "@/stores/Menu";

import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import Icons from "@/components/icons/Icons.vue";
import SvgImg from "@/components/Svg.vue";
import Pagination from "@/components/Page.vue";

import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import dayjs from "dayjs";
import { useObjectUrl } from "@vueuse/core";

// import { Draggable } from "@he-tree/vue";
// import "@he-tree/vue/style/default.css";

// ---
const store_common = useCommonData();
const { dropdown_unit } = storeToRefs(store_common);
const { getDropdownUnit } = store_common;

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const { dateFormat, leaveListPage, list_actionBtnName, sort_actionBtnName } =
  store_general;

// const store_structure = useStructure();
// const { param_get, data_get } = storeToRefs(store_structure);
// const { getUnit, deleteUnit, putUnitSort, intParamGet } = store_structure;

const store_behavior = useBehaviorStore();
const { param_get, data_get, dropdown_behaviorType } =
  storeToRefs(store_behavior);
const { getBehavior, getBehaviorType, intParamGet } = store_behavior;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  document.querySelector("body").classList.add("play", "load");

  // await Promise.all([getDropdownUnit(), getUnit()]);
  await Promise.all([getBehaviorType()]);
  // dropdownInitial();

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamGet();
  data_get.value = {};
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  // leaveListPage(to, "SiteStructure", param_get.value);
});

// -------
// 日期條件 -------
const status_loading = ref(false);

const downloadBehaviorList = async () => {
  try {
    status_loading.value = true;

    param_get.value.StartTime = !!param_get.value.StartTime
      ? dayjs(param_get.value.StartTime).format("YYYY/MM/DD")
      : "";
    param_get.value.EndTime = !!param_get.value.EndTime
      ? dayjs(param_get.value.EndTime).format("YYYY/MM/DD")
      : "";

    const res = await getBehavior();

    const url = window.URL.createObjectURL(new Blob([res.data]));
    let link = document.createElement("a");
    link.style.display = "none";
    link.href = url;

    link.setAttribute(
      "download",
      `${param_get.value.TableName}-${param_get.value.StartTime}-${param_get.value.EndTime}.xlsx`
    );
    link.setAttribute("target", "_blank");

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    status_loading.value = false;
  } catch (error) {
    
  }
};
</script>

<template>
  <div class="Card">
    <div class="searchBox">
      <div class="condition">
        <div class="selectBox">
          <span class="sTitle">單元</span>
          <label>
            <select v-model="param_get.TableName">
              <option value="">全部</option>
              <option
                v-for="item in dropdown_behaviorType.infos"
                :key="item.value"
                :value="item.value"
              >
                {{ item.text_CN }}
              </option>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>

        <div class="textType w_auto">
          <span class="sTitle">查詢日期</span>

          <div class="row_time">
            <div class="timeType">
              <Datepicker
                v-model="param_get.StartTime"
                class="date_picker_fit"
                :enableTimePicker="false"
                clearable
                :format="dateFormat"
                autoApply
                hideOffsetDates
                placeholder="日期"
              />
            </div>
            ~
            <div class="timeType">
              <Datepicker
                v-model="param_get.EndTime"
                class="date_picker_fit"
                :enableTimePicker="false"
                clearable
                :format="dateFormat"
                autoApply
                hideOffsetDates
                placeholder="日期"
              />
            </div>
          </div>
        </div>

        <div class="btnBox">
          <button
            class="btn blueLight_noFill search"
            :class="{ loading: status_loading }"
            title="search then download button"
            type="button"
            @click="downloadBehaviorList()"
          >
            <Icons :name="status_loading ? 'loader' : 'search'" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" src="@/assets/style/searchBox.scss" scoped></style>
<style lang="scss" scoped>
// @use "@/assets/style/parameter.scss" as *;
.w_auto {
  width: auto !important;
}

.row_time {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.timeType {
  :deep(.dp__input) {
    height: 45px;
    width: 170px;
  }
}

.loading {
  opacity: 0.9;

  .icon_box {
    -webkit-animation: rotate-center 1s ease infinite both;
    animation: rotate-center 1s ease infinite both;
  }
}

@-webkit-keyframes rotate-center {
  0% {
    -webkit-transform: rotate(0);
    transform: rotate(0);
  }
  100% {
    -webkit-transform: rotate(360deg);
    transform: rotate(360deg);
  }
}

@keyframes rotate-center {
  0% {
    -webkit-transform: rotate(0);
    transform: rotate(0);
  }
  100% {
    -webkit-transform: rotate(360deg);
    transform: rotate(360deg);
  }
}
</style>
