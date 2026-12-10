<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useCompanyFormStore } from "@/stores/FnPage/CompanyForm";
import { useGeneralStore } from "@/stores/General.js";
import { useCategoryStore } from "@/stores/FnPage/Category";

import SvgImg from "@/components/Svg.vue";
import Icons from "@/components/icons/Icons.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

// import { Draggable } from "@he-tree/vue";
// import "@he-tree/vue/style/default.css";

const store_category = useCategoryStore();
const { param_getCategory, data_getCategory } = storeToRefs(store_category);
const { getFrontCategory, intParamGetCategory } = store_category;

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const { leaveListPage, list_actionBtnName, sort_actionBtnName } = store_general;

const store_companyForm = useCompanyFormStore();
const { param_get, data_get } = storeToRefs(store_companyForm);
const { getCompanyForm, deleteCompanyForm, intParamGet } = store_companyForm;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  document.querySelector("body").classList.add("play", "load");

  param_getCategory.value.ParameterType = "CompanyFormType";
  await Promise.all([getFrontCategory(), getCompanyForm()]);

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamGet();
  intParamGetCategory();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "CompanyForm", param_get.value);
});

async function refresh() {
  document.querySelector("body").classList.add("play", "load");
  await getCompanyForm();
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
const status_sortReviewing = computed(
  () => data_get?.value?.sortData?.reviewStatus === "Reviewing"
);

// Drag & Drop -------
// const dragID = ref(0);
// const sort = async () => {
//   dragID.value++;
//   const newSort = data_get.value.infos.map((e) => e.companyFormBackStageId);

//   document.querySelector("body").classList.add("play", "load");
//   await putCompanyFormSort(newSort);
//   document.querySelector("body").classList.remove("play", "load");
// };

// category -------
const categoryTrans = (optionID) => {
  const target = data_getCategory.value.infos.find(
    (item) => item.parameterValue === optionID
  );

  if (target) return target.parameterName_CN;
  else return "未分類";
};
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteCompanyForm"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="toolBox">
    <div class="btnBox">
      <router-link
        :to="{ name: 'CompanyFormTypeList' }"
        title="分類"
        class="btn violet"
      >
        <Icons name="sort" />
        分類
      </router-link>

      <router-link
        :to="{ name: 'CompanyFormSort' }"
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
        :to="{ name: 'CompanyFormAdd' }"
        title="新增"
        class="btn green"
      >
        <SvgImg name="add"></SvgImg>新增
      </router-link>
    </div>
  </div>

  <div v-if="data_get.status" class="Card">
    <div class="searchBox hasRemind">
      <div class="condition">
        <div class="selectBox">
          <span class="sTitle">分類</span>
          <label>
            <select v-model="param_get.Category" @change="refresh()">
              <option value="">全部</option>
              <option
                v-for="category in data_getCategory.infos"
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
            @click="refresh()"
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
            <th class="">分類</th>
            <th class="">項目</th>
            <th class="tc nowrap">中文版檔案</th>
            <th class="tc nowrap">英文版檔案</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr
              v-for="item in data_get.infos"
              :key="item.companyFormBackStageId"
            >
              <td class="word_breakAll">{{ item.categoryName }}</td>
              <td class="">{{ item.title_CN }}</td>
              <td class="">
                <div v-if="item.file_CN" class="imgBox">
                  <img
                    src="@/assets/images/icon/tree_check.svg"
                    alt="check mark"
                  />
                </div>
              </td>

              <td class="">
                <div v-if="item.file_ENG" class="imgBox">
                  <img
                    src="@/assets/images/icon/tree_check.svg"
                    alt="check mark"
                  />
                </div>
              </td>

              <td class="two">
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'CompanyFormEdit',
                      params: { id: item.companyFormBackStageId },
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
                    @click="deleteClick(item.companyFormBackStageId)"
                  >
                    <SvgImg name="del"></SvgImg>刪除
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
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" src="@/assets/style/searchBox.scss" scoped></style>
<style lang="scss" scoped></style>
