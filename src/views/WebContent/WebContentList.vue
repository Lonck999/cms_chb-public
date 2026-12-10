<script setup>
import { ref, onMounted, computed, onUnmounted, watchEffect } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useWebContent } from "@/stores/WebContent";
import { useCommonData } from "@/stores/common";
import { useGeneralStore } from "@/stores/General.js";
// import { useMenuData } from "@/stores/Menu";

import Page from "@/components/Page.vue";
import SvgImg from "@/components/Svg.vue";
import Icon from "@/components/icons/Icons.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const store_content = useWebContent();
const { param_get, data_get } = storeToRefs(store_content);
const { getUnitContent, intParamGet } = store_content;

const store_common = useCommonData();
const { dropdown_unitContentType: data_unitContentType, dropdown_unit } =
  storeToRefs(store_common);
const { getDropdownUnitContentType: getUnitContentType, getDropdownUnit } =
  store_common;

const store_general = useGeneralStore();
const { leaveListPage, list_actionBtnName } = store_general;

// 預先看到的是第一層
param_get.value.unitParentId = 0;
param_get.value.orderBy = "sort";
const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  document.querySelector("body").classList.add("play", "load");

  await Promise.all([
    getUnitContentType(),
    getDropdownUnit(),
    getUnitContent(),
  ]);
  dropdownInitial();
  dataInitial();

  document.querySelector("body").classList.remove("play", "load");
});

function dataInitial() {
  if (!data_get.value?.infos) return;
  data_get.value.infos.forEach((item) => {
    const target = dropdown_unit.value.infos.filter(
      (item2) => item2.parentId === item.unitId
    );

    item.childCount = target.length;
  });
}

onUnmounted(async () => {
  intParamGet();
  data_get.value = { status: true };
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  // if (to.name === "WebContentEdit") {
  //   sessionStorage.setItem(
  //     "param-web-content",
  //     JSON.stringify(param_get.value)
  //   );
  // }

  leaveListPage(to, "WebContent", param_get.value);
});

// 權限相關
const menuInfo = JSON.parse(localStorage.getItem("menuInfo"));
const routeLimit = computed(() => {
  const unit = menuInfo.find((item) => {
    return item.menuId =REDACTED;
  });
  return unit;
});

const lvDropdown = ref([]);
const currentLv = ref(0);
function dropdownInitial() {
  if (!dropdown_unit.value?.infos) return;
  const unitParentId = param_get.value.unitParentId;
  const unitId = param_get.value.unitId;
  currentLv.value = unitId;
  dropdownSort(unitParentId, unitId);
}

// Recursion
function dropdownSort(parentId, unitId) {
  const currentUnitId = param_get.value.unitId;
  const lvZ = dropdown_unit.value.infos.filter(
    (item) => item.parentId === parentId && item.value !== currentUnitId
  );
  lvDropdown.value.unshift({
    data: lvZ,
    current: unitId === currentUnitId ? 0 : unitId,
  });

  const lvY = dropdown_unit.value.infos.find((item) => item.value === parentId);

  if (!lvY) return;
  dropdownSort(lvY.parentId, lvY.value);
}

const lvChange = async (unitId, index) => {
  const selectedId = Number(unitId);
  lvDropdown.value.splice(index + 1);

  if (!selectedId) {
    index === 0
      ? (param_get.value.unitParentId = 0)
      : (param_get.value.unitParentId = lvDropdown.value[index - 1].current);
  } else {
    param_get.value.unitParentId = selectedId;

    // add child dropdown
    const child = dropdown_unit.value.infos.filter(
      (item) => item.parentId === selectedId
    );
    if (!!child.length) lvDropdown.value.push({ data: child, current: 0 });
  }

  param_get.value.currentPage = 1;
  document.querySelector("body").classList.add("play", "load");
  await getUnitContent();
  dataInitial();
  document.querySelector("body").classList.remove("play", "load");
};

// 子頁設定 -------
const childPageSetting = async (unitId) => {
  lvDropdown.value.at(-1).current = unitId;
  lvChange(unitId, lvDropdown.value.length - 1);
};

// top sort change -------
const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getUnitContent();
  document.querySelector("body").classList.remove("play", "load");
};

// dropdown -------
const dropdownChange = async () => {
  param_get.value.CurrentPage = 1;
  refresh();
};

// 審核相關
const isReview = JSON.parse(localStorage.getItem("isReview"));

watchEffect(() => {});
</script>

<template>
  <div v-if="data_get.status" class="Card">
    <div class="searchBox">
      <div class="condition">
        <template v-for="(lv, index) in lvDropdown" :key="lv">
          <div class="selectBox">
            <span class="sTitle">第{{ index + 1 }}層分類</span>
            <label>
              <select
                v-model="lv.current"
                @change="lvChange($event.target.value, index)"
              >
                <option :value="0">本層</option>
                <option
                  v-for="item in lv.data"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.text_CN }}
                </option>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </template>

        <div class="selectBox">
          <span class="sTitle">內容類型</span>
          <label>
            <select
              v-model="param_get.unitContentTypeId"
              @change="dropdownChange()"
            >
              <option :value="null">全部</option>
              <option
                v-for="item in data_unitContentType.infos"
                :key="item.value"
                :value="item.value"
              >
                {{ item.text_CN }}
              </option>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>
        <label class="textType">
          <span class="sTitle">單元名稱關鍵字</span>
          <input
            type="text"
            v-model.trim="param_get.keyword"
            placeholder="請輸入關鍵字"
          />
        </label>
        <div class="btnBox">
          <router-link
            to=""
            @click="dropdownChange()"
            title="搜尋"
            class="btn blueLight search"
          >
            <SvgImg name="search"></SvgImg>
          </router-link>
        </div>
      </div>
      <!-- <div class="sort">
        <div class="selectBox">
          <span class="sTitle">排序依據</span>
          <label>
            <select v-model="param_get.isDesc" @change="refresh()">
              <option :value="true">建立日期近到遠</option>
              <option :value="false">建立日期遠到近</option>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>
      </div> -->
    </div>

    <div class="tableListBox">
      <table>
        <thead>
          <tr>
            <th>單元名稱</th>
            <th>路徑</th>
            <th>內容類型</th>
            <th class="tc">子頁數量</th>
            <th
              class="operationBlock"
              :class="lvDropdown?.length > 1 ? 'two' : 'one'"
            >
              操作
            </th>
          </tr>
        </thead>

        <tbody>
          <template v-if="!!data_get.infos?.length">
            <tr v-for="data in data_get.infos" :key="data.unitId">
              <td>{{ data.unitName_CN }}</td>
              <td class="thisNowrap">{{ data.path_CN }}</td>
              <td class="thisNowrap">
                {{ data.unitContentTypeName_CN }}
                <template v-if="data.programModelName_CN">
                  - {{ data.programModelName_CN }}
                </template>
              </td>
              <td class="tc">{{ data.childCount }}</td>
              <td>
                <div class="btnBox">
                  <router-link
                    v-if="data.childCount"
                    to=""
                    title="子頁設定"
                    class="btn blueLight"
                    @click="childPageSetting(data.unitId)"
                  >
                    <SvgImg name="setting"></SvgImg>子頁設定
                  </router-link>

                  <router-link
                    v-if="lvDropdown?.length > 1"
                    :to="{
                      name: 'WebContentEdit',
                      params: {
                        id: data.unitId,
                        backendId: data.unitBackStageId,
                      },
                    }"
                    title="編輯"
                    class="btn"
                    :class="{
                      orgLight:
                        list_actionBtnName(
                          isReview,
                          data.reviewStatus,
                          data.isTemporarySave
                        ) === '編輯',
                      grayLight:
                        list_actionBtnName(
                          isReview,
                          data.reviewStatus,
                          data.isTemporarySave
                        ) === '審核' ||
                        list_actionBtnName(
                          isReview,
                          data.reviewStatus,
                          data.isTemporarySave
                        ) === '審核中',
                      greenLight:
                        list_actionBtnName(
                          isReview,
                          data.reviewStatus,
                          data.isTemporarySave
                        ) === '暫存編輯中',
                    }"
                  >
                    <Icon
                      :name="data.isTemporarySave ? 'box_file' : 'review'"
                    />

                    {{
                      list_actionBtnName(
                        isReview,
                        data.reviewStatus,
                        data.isTemporarySave
                      )
                    }}
                  </router-link>
                </div>
              </td>
            </tr>
          </template>

          <tr v-else>
            <td class="tc" colspan="5">- 無子分頁 -</td>
          </tr>
        </tbody>
      </table>
    </div>

    <Page
      :currentPage="param_get.currentPage"
      :pageSize="param_get.pageSize"
      :totalCount="data_get.totalCount"
      :refresh="refresh"
      @pageSizeChange="(pageSize) => (param_get.pageSize = pageSize)"
      @pageChange="(currentPage) => (param_get.currentPage = currentPage)"
    />
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" src="@/assets/style/searchBox.scss" scoped></style>
