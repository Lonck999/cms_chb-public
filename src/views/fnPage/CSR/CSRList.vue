<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useCSRStore } from "@/stores/FnPage/CSR";
import { useGeneralStore } from "@/stores/General.js";
import { useCategoryStore } from "@/stores/FnPage/Category";

import Icons from "@/components/icons/Icons.vue";
import Pagination from "@/components/Page.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const store_category = useCategoryStore();
const { param_getCategory, data_getCategory } = storeToRefs(store_category);
const { getFrontCategory, intParamGetCategory } = store_category;

const store_CSR = useCSRStore();
const { param_get, data_get } = storeToRefs(store_CSR);
const { getCSR, deleteCSR, intParamGet } = store_CSR;

const store_general = useGeneralStore();
const { generalYearRange, showDeleteConfirmAlert } = storeToRefs(store_general);
const { leaveListPage, list_actionBtnName, sort_actionBtnName } = store_general;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  param_getCategory.value.ParameterType = "SustainabilityPerformanceType";

  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getFrontCategory(), getCSR()]);
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamGet();
  intParamGetCategory();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "CSR", param_get.value);
});

async function refresh() {
  document.querySelector("body").classList.add("play", "load");
  await getCSR();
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
const status_sortReviewing = computed(
  () => data_get?.value?.sortData?.reviewStatus === "Reviewing"
);

// // -------
// const categoryTrans = (optionID) => {
//   const target = dropdown_CSR.value.find(
//     (item) => item.parameterValue === optionID
//   );

//   if (target) return target.parameterName_CN;
//   else return "未分類";
// };

// const category_actionBtnName = (isReview, status_reviewing) => {
//   if (status_reviewing) return isReview ? "分類審核" : "分類審核中";
//   return "分類";
// };

// dropdown -------
const dropdownChange = async () => {
  param_get.value.CurrentPage = 1;
  refresh();
};
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteCSR"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="toolBox">
    <div class="btnBox">
      <router-link
        :to="{ name: 'CSRTypeList' }"
        title="分類"
        class="btn violet"
      >
        <Icons name="sort" />
        分類
      </router-link>

      <router-link
        :to="{ name: 'CSRSort' }"
        :title="sort_actionBtnName(isReview, status_sortReviewing)"
        class="btn"
        :class="[
          sort_actionBtnName(isReview, status_sortReviewing) === '排序'
            ? 'blue'
            : 'grayLight',
        ]"
      >
        <Icons name="sort" />

        {{ sort_actionBtnName(isReview, status_sortReviewing) }}
      </router-link>

      <router-link :to="{ name: 'CSRAdd' }" title="新增" class="btn green">
        <Icons name="add" />
        新增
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

            <Icons name="rightArrow" />
          </label>
        </div>

        <div class="selectBox">
          <span class="sTitle">分類</span>
          <label>
            <select v-model="param_get.Category" @change="dropdownChange()">
              <option value="">全部</option>
              <option
                v-for="category in data_getCategory.infos"
                :key="category.value"
                :value="category.value"
              >
                {{ category.text_CN }}
              </option>
            </select>

            <Icons name="rightArrow" />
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
            <Icons name="search" />
          </router-link>
        </div>
      </div>
    </div>

    <div class="tableListBox">
      <table>
        <thead>
          <tr>
            <th class="year tc">年份</th>
            <th class="tc w100">分類</th>
            <th class="">項目</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr v-for="item in data_get.infos" :key="item.csrBackStageId">
              <td class="tc">{{ item.year }}</td>
              <td class="tc">{{ item.categoryName }}</td>
              <td class="">{{ item.title_CN }}</td>
              <td>
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'CSREdit',
                      params: { id: item.csrBackStageId },
                    }"
                    title="編輯"
                    class="btn"
                    :class="[
                      list_actionBtnName(isReview, item.reviewStatus) === '編輯'
                        ? 'orgLight'
                        : 'grayLight',
                    ]"
                  >
                    <Icons name="review" />
                    {{ list_actionBtnName(isReview, item.reviewStatus) }}
                  </router-link>
                  <button
                    v-if="
                      !(
                        item.behaviorType === 'Del' &&
                        item.reviewStatus === 'Reviewing'
                      )
                    "
                    title="刪除"
                    class="btn redLight"
                    @click="deleteClick(item.csrBackStageId)"
                  >
                    <Icons name="delete_circle" />

                    刪除
                  </button>
                </div>
              </td>
            </tr>
          </template>

          <tr v-else>
            <td colspan="4"><p class="listEmpty">- 無資料 -</p></td>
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
