<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useReportStore } from "@/stores/FnPage/Report";
import { useGeneralStore } from "@/stores/General.js";

import SvgImg from "@/components/Svg.vue";
import Pagination from "@/components/Page.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const store_common = useCommonData();
const { dropdown_reportType } = storeToRefs(store_common);
const { getDropdownReportType } = store_common;

const store_report = useReportStore();
const { param_get, data_get } = storeToRefs(store_report);
const { getReport, deleteReport, intParamGet } = store_report;

const store_general = useGeneralStore();
const { generalYearRange, showDeleteConfirmAlert } = storeToRefs(store_general);
const { leaveListPage, list_actionBtnName } = store_general;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getDropdownReportType(), getReport()]);
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamGet();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "Report", param_get.value);
});

async function refresh() {
  document.querySelector("body").classList.add("play", "load");
  await getReport();
  document.querySelector("body").classList.remove("play", "load");
}

// delete -------
const deletedId = ref(null);
const deleteClick = (id) => {
  deletedId.value = id;
  showDeleteConfirmAlert.value = true;
};

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));

// -------
const categoryTrans = (optionID) => {
  const target = dropdown_reportType.value.find(
    (item) => item.value === optionID
  );

  if (target) return target.text_CN;
  else return "未分類";
};

// dropdown -------
const dropdownChange = async () => {
  param_get.value.CurrentPage = 1;
  refresh();
};
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteReport"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="toolBox">
    <div class="btnBox">
      <router-link
        v-if="!isReview || isSuperManager"
        :to="{ name: 'ReportAdd' }"
        title="新增"
        class="btn green"
      >
        <SvgImg name="add"></SvgImg>新增
      </router-link>
    </div>
  </div>

  <div v-if="data_get.status" class="Card">
    <div class="searchBox">
      <div class="condition">
        <div class="selectBox">
          <span class="sTitle">年份</span>
          <label>
            <select v-model="param_get.Year" @change="dropdownChange()">
              <option :value="null">全部</option>
              <option
                v-for="year in generalYearRange"
                :key="year"
                :value="year"
              >
                {{ year }}
              </option>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>

        <div class="selectBox">
          <span class="sTitle">分類</span>
          <label>
            <select v-model="param_get.Category" @change="dropdownChange()">
              <option value="">全部</option>
              <option
                v-for="category in dropdown_reportType"
                :key="category.value"
                :value="category.value"
              >
                {{ category.text_CN }}
              </option>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>

        <label class="textType">
          <span class="sTitle">單元名稱關鍵字</span>
          <input
            type="text"
            v-model="param_get.Keyword"
            placeholder="請輸入關鍵字"
          />
        </label>
        <div class="btnBox">
          <router-link
            to=""
            title="搜尋"
            @click="dropdownChange()"
            class="btn blueLight search"
          >
            <SvgImg name="search"></SvgImg>
          </router-link>
        </div>
      </div>
    </div>

    <div class="tableListBox">
      <table>
        <thead>
          <tr>
            <th class="year tc">年份</th>
            <th class="tc w120">分類</th>
            <th class="">項目</th>
            <th class="tc">中文版檔案</th>
            <th class="tc">英文版檔案</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr v-for="item in data_get.infos" :key="item.reportBackStageId">
              <td class="tc">{{ item.year }}</td>
              <td class="tc">{{ categoryTrans(item.category) }}</td>
              <td class="">{{ item.title_CN }}</td>
              <td>
                <div v-if="item.file_CN" class="imgBox">
                  <img
                    src="@/assets/images/icon/tree_check.svg"
                    alt="check mark"
                  />
                </div>
              </td>
              <td>
                <div v-if="item.file_ENG" class="imgBox">
                  <img
                    src="@/assets/images/icon/tree_check.svg"
                    alt="check mark"
                  />
                </div>
              </td>
              <td>
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'ReportEdit',
                      params: { id: item.reportBackStageId },
                    }"
                    title="編輯"
                    class="btn orgLight"
                    :class="[
                      list_actionBtnName(isReview, item.reviewStatus) === '編輯'
                        ? 'orgLight'
                        : 'grayLight',
                    ]"
                  >
                    <SvgImg name="review" />
                    {{ list_actionBtnName(isReview, item.reviewStatus) }}
                  </router-link>
                  <button
                    v-if="item.reviewStatus !== 'Reviewing'"
                    title="刪除"
                    class="btn redLight"
                    @click="deleteClick(item.reportBackStageId)"
                  >
                    <SvgImg name="del"></SvgImg>刪除
                  </button>
                </div>
              </td>
            </tr>
          </template>
          <tr v-else>
            <td colspan="6"><p class="listEmpty">- 無資料 -</p></td>
          </tr>
        </tbody>
      </table>
    </div>

    <Pagination
      :currentPage="param_get.CurrentPage"
      :pageSize="param_get.PageSize"
      :totalCount="data_get.totalCount"
      :refresh="refresh"
      @pageSizeChange="(pageSize) => (param_get.PageSize = pageSize)"
      @pageChange="(currentPage) => (param_get.CurrentPage = currentPage)"
    />
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" src="@/assets/style/searchBox.scss" scoped></style>
<style lang="scss" scoped></style>
