<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useFinancialQuarterly } from "@/stores/FnPage/FinancialQuarterly";
import { useGeneralStore } from "@/stores/General.js";

import SvgImg from "@/components/Svg.vue";
import Icons from "@/components/icons/Icons.vue";

import Pagination from "@/components/Page.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const store_financialQuarterly = useFinancialQuarterly();
const { param_get, data_get } = storeToRefs(store_financialQuarterly);
const { getFinancialQuarterly, deleteFinancialQuarterly, intParamGet } =
  store_financialQuarterly;

const store_general = useGeneralStore();
const { generalYearRange, showDeleteConfirmAlert } = storeToRefs(store_general);
const { quarterTrans, leaveListPage, list_actionBtnName, sort_actionBtnName } =
  store_general;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  document.querySelector("body").classList.add("play", "load");
  await getFinancialQuarterly();

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamGet();
  data_get.value = { status: true };
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "FinancialQuarterly", param_get.value);
});

// dropdown change -------
const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getFinancialQuarterly();
  document.querySelector("body").classList.remove("play", "load");
};

// delete -------
const deletedId = ref(null);
const deleteClick = (id) => {
  deletedId.value = id;
  showDeleteConfirmAlert.value = true;
};

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));
const status_sortReviewing = computed(
  () => data_get?.value?.sortData?.reviewStatus === "Reviewing"
);

// dropdown -------
const dropdownChange = async () => {
  param_get.value.CurrentPage = 1;
  refresh();
};
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteFinancialQuarterly"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="toolBox">
    <div class="btnBox">
      <router-link
        :to="{ name: 'FinancialQuarterlySort' }"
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

      <router-link
        v-if="!isReview || isSuperManager"
        :to="{ name: 'FinancialQuarterlyAdd' }"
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
          <span class="sTitle">季度</span>
          <label>
            <select v-model="param_get.Season" @change="dropdownChange()">
              <option :value="null">全部</option>
              <option v-for="season in 4" :key="season" :value="season">
                {{ quarterTrans(season) }}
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
            <th class="year tc">季度</th>
            <th class="">項目</th>
            <th class="tc">中文版檔案</th>
            <th class="tc">英文版檔案</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr
              v-for="item in data_get.infos"
              :key="item.financialQuarterlyBackStageId"
            >
              <td class="tc">{{ item.year }}</td>
              <td class="tc">{{ quarterTrans(item.season) }}</td>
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
                      name: 'FinancialQuarterlyEdit',
                      params: { id: item.financialQuarterlyBackStageId },
                    }"
                    title="編輯"
                    class="btn"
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
                    v-if="
                      !(
                        item.behaviorType === 'Del' &&
                        item.reviewStatus === 'Reviewing'
                      )
                    "
                    title="刪除"
                    class="btn redLight"
                    @click="deleteClick(item.financialQuarterlyBackStageId)"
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
