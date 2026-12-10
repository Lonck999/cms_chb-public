<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useCompanyRuleStore } from "@/stores/FnPage/CompanyRule";
import { useGeneralStore } from "@/stores/General";
import { useCategoryStore } from "@/stores/FnPage/Category";

import Icons from "@/components/icons/Icons.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import Pagination from "@/components/Page.vue";

const store_category = useCategoryStore();
const { param_getCategory, data_getCategory } = storeToRefs(store_category);
const { getFrontCategory, intParamGetCategory } = store_category;

const store_companyRule = useCompanyRuleStore();
const { param_get, data_get } = storeToRefs(store_companyRule);
const { getCompanyRule, deleteCompanyRule, intParamGet } = store_companyRule;

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const { leaveListPage, list_actionBtnName, sort_actionBtnName } = store_general;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  param_getCategory.value.ParameterType = "CompanyRuleType";

  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getFrontCategory(), getCompanyRule()]);

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamGet();
  intParamGetCategory();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "CompanyRule", param_get.value);
});

async function refresh() {
  document.querySelector("body").classList.add("play", "load");
  await getCompanyRule();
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

// // Drag & Drop -------
// const dragID = ref(0);
// const sort = async () => {
//   dragID.value++;
//   const newSort = data_get.value.infos.map((e) => e.companyRuleBackStageId);

//   document.querySelector("body").classList.add("play", "load");
//   await putCompanyRuleSort(newSort);
//   document.querySelector("body").classList.remove("play", "load");
// };

// -------
const categoryTrans = (optionID) => {
  const target = data_getCategory.value.infos.find(
    (item) => item.parameterValue === optionID
  );

  if (target) return target.parameterName_CN;
  else return "未分類";
};

const dropdownChange = async () => {
  param_get.value.CurrentPage = 1;
  refresh();
};
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteCompanyRule"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="toolBox">
    <div class="btnBox">
      <router-link
        :to="{ name: 'CompanyRuleTypeList' }"
        title="分類"
        class="btn violet"
      >
        <Icons name="sort" />
        分類
      </router-link>

      <router-link
        :to="{ name: 'CompanyRuleSort' }"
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
        :to="{ name: 'CompanyRuleAdd' }"
        title="新增"
        class="btn green"
      >
        <Icons name="add" />

        新增
      </router-link>
    </div>
  </div>

  <div v-if="data_get.status" class="Card">
    <div class="searchBox">
      <div class="condition">
        <div class="selectBox">
          <span class="sTitle">分類</span>
          <label>
            <!-- <pre>{{ data_getCategory.infos }}</pre> -->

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
            <th class="">分類</th>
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
              :key="item.companyRuleBackStageId"
            >
              <td>{{ item.categoryName }}</td>
              <td>{{ item.title_CN }}</td>
              <td>
                <Icons v-if="item.file_CN" name="check" class="c_light" />
              </td>
              <td>
                <Icons v-if="item.file_ENG" name="check" class="c_light" />
              </td>

              <td>
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'CompanyRuleEdit',
                      params: { id: item.companyRuleBackStageId },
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
                    title="新增"
                    class="btn redLight"
                    @click="deleteClick(item.companyRuleBackStageId)"
                  >
                    <Icons name="delete_circle" />

                    刪除
                  </button>
                </div>
              </td>
            </tr>
          </template>

          <tr v-else>
            <td colspan="5"><p class="listEmpty">- 無資料 -</p></td>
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
