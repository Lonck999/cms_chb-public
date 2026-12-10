<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useKeyVisualData } from "@/stores/KeyVisual";
import { useCommonData } from "@/stores/common";
import { useGeneralStore } from "@/stores/General.js";

import Icons from "@/components/icons/Icons.vue";
import SvgImg from "@/components/Svg.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const store_common = useCommonData();
const { dropdown_keyVisualCategory } = storeToRefs(store_common);
const { getDropdownKeyVisualCategory } = store_common;

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const { list_actionBtnName, sort_actionBtnName } = store_general;

const store = useKeyVisualData();
const { param_get, data_get, data_getCategory, param_getCategory } =
  storeToRefs(store);
const {
  deleteBanner,
  getBanner,
  getBannerCategory,
  intParamGet,
  intParamGetCategory,
  putBannerSort,
} = store;

// 保留搜尋狀態 -------
const param_session = JSON.parse(sessionStorage.getItem("param-get"));
onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  if (param_session) {
    param_get.value = param_session;
    param_getCategory.value.KeyVisualCategoryId =
      param_session.KeyVisualCategoryId;

    await Promise.all([
      getDropdownKeyVisualCategory(),
      getBannerCategory(),
      getBanner(),
    ]);
  } else {
    await Promise.all([
      getDropdownKeyVisualCategory(),
      getBannerCategory(),
      // getBanner(),
    ]);
  }

  // console.log("data_get.value :>> ", data_get.value);
  // console.log("data_getCategory.value :>> ", data_getCategory.value);
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamGet();
  intParamGetCategory();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  if (
    to.name === "BannerAdd" ||
    to.name === "BannerEdit" ||
    to.name === "BannerCategoryEdit" ||
    to.name === "BannerSort"
  ) {
    sessionStorage.setItem("param-get", JSON.stringify(param_get.value));
  } else {
    sessionStorage.removeItem("param-get", JSON.stringify(param_get.value));
  }
});

async function refresh() {
  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getBannerCategory(), getBanner()]);

  document.querySelector("body").classList.remove("play", "load");
}

// 權限相關
const menuInfo = JSON.parse(localStorage.getItem("menuInfo"));
const routeLimit = computed(() => {
  const unit = menuInfo.find((item) => {
    return item.menuId =REDACTED;
  });
  return unit;
});

// delete -------
const deletedId = ref(null);
const deleteClick = (id) => {
  deletedId.value = id;
  showDeleteConfirmAlert.value = true;
};

// 分類切換
const keyVisualCategoryChange = async (ID) => {
  const categoryId = ID !== "全部" ? Number(ID) : null;

  param_getCategory.value.KeyVisualCategoryId = categoryId;
  param_get.value.KeyVisualCategoryId = categoryId;

  document.querySelector("body").classList.add("play", "load");
  if (categoryId) {
    refresh();
  } else {
    data_get.value = { status: true };
    await getBannerCategory();
  }
  document.querySelector("body").classList.remove("play", "load");
};

// //排序
// const dragID = ref(0);
// const sort = async () => {
//   dragID.value++;
//   const newSort = data_get.value.infos.map((e) => e.keyVisualBackStageId);

//   document.querySelector("body").classList.add("play", "load");
//   await putBannerSort(newSort);
//   document.querySelector("body").classList.remove("play", "load");
// };

// 審核相關
// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));
const status_sortReviewing = computed(
  () => data_get?.value?.sortData?.reviewStatus === "Reviewing"
);
// general function -------
function imgInitial(src) {
  if (src === "PresetPhoto" || !src) return "";
  return src;
}
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteBanner"
    :Fn_refresh="refresh"
  />

  <div class="toolBox" v-if="data_get.status">
    <div class="btnBox">
      <router-link
        v-show="param_get.KeyVisualCategoryId"
        :to="{ name: 'BannerSort' }"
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
        :to="{ name: 'BannerAdd' }"
        title="新增"
        class="btn green"
      >
        <SvgImg name="add"></SvgImg>新增
      </router-link>
    </div>
  </div>

  <div v-if="data_getCategory.status || data_get.status" class="Card">
    <div class="searchBox">
      <div class="condition">
        <div class="selectBox">
          <span class="sTitle">類別</span>
          <label>
            <select
              v-model="param_get.KeyVisualCategoryId"
              @change="keyVisualCategoryChange($event.target.value)"
            >
              <option :value="null">全部</option>
              <template
                v-for="item in dropdown_keyVisualCategory"
                :key="item.value"
              >
                <option :value="item.value">{{ item.text_CN }}</option>
              </template>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>
      </div>
    </div>

    <div class="tableListBox">
      <table class="min600">
        <thead>
          <tr>
            <th>類別</th>
            <th class="time">Banner數量</th>
            <th class="tc">使用狀態</th>
            <th
              class="operationBlock"
              :class="!param_get.KeyVisualCategoryId ? 'two' : 'one'"
            >
              操作
            </th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="item in data_getCategory.infos"
            :key="item.keyVisualCategoryId"
          >
            <td>
              {{ item.title_CN }}
            </td>
            <td class="tc">{{ item.subCount ? item.subCount : 0 }}</td>
            <td class="tc">
              <p v-if="item.isEnable" class="c_green">啟用中</p>
              <p v-else class="c_red">停用中</p>
            </td>
            <td>
              <div class="btnBox">
                <button
                  v-show="!param_get.KeyVisualCategoryId"
                  title="編輯"
                  class="btn blueLight"
                  @click="keyVisualCategoryChange(item.keyVisualCategoryId)"
                >
                  <SvgImg name="edit"></SvgImg>Banner管理
                </button>

                <router-link
                  :to="{
                    name: 'BannerCategoryEdit',
                    params: {
                      id: item.keyVisualCategoryBackStageId,
                    },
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
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="param_get.KeyVisualCategoryId" class="tableListBox mt-1rem">
      <table>
        <thead>
          <tr>
            <th class="img">縮圖</th>
            <th class="w-220">標題</th>
            <th class="">英文標題</th>
            <th class="two" v-if="data_getCategory.info.reviewStatus !== 'Reviewing'">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr v-for="item in data_get.infos" :key="item.keyVisualBackStageId">
              <td class="img">
                <p>
                  <img
                    v-if="item.file_PC?.filePath"
                    v-src="item.file_PC?.filePath"
                  />
                </p>
              </td>

              <td class="full">{{ item.keyVisualTitle_CN }}</td>
              <td class="full">{{ item.keyVisualTitle_ENG }}</td>
              <td class="two" v-if="data_getCategory.info.reviewStatus !== 'Reviewing'">
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'BannerEdit',
                      params: { id: item.keyVisualBackStageId },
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
                    @click="deleteClick(item.keyVisualBackStageId)"
                  >
                    <SvgImg name="del"></SvgImg>刪除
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

      <div class="noData" v-if="!data_get.infos?.length"></div>
    </div>
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" src="@/assets/style/searchBox.scss" scoped></style>
