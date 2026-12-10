<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useCompanyRuleStore } from "@/stores/FnPage/CompanyRule";
import { useGeneralStore } from "@/stores/General";
import { useReVersionStore } from "@/stores/ReVersion";
import { useReviewData } from "@/stores/Review";
import { useCategoryStore } from "@/stores/FnPage/Category";

import CalloutReview from "@/components/callout/CalloutReview.vue";
import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import Icons from "@/components/icons/Icons.vue";
import LightBox from "@/components/LightBox.vue";
import ReviewBoxSort from "@/components/review/ReviewBoxSort.vue";
import SvgImg from "@/components/Svg.vue";

import DD from "vuedraggable";

const router = useRouter();

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, edit_actionBtnName } = store_general;

const store_companyRule = useCompanyRuleStore();
const { param_get, data_get, param_sort } = storeToRefs(store_companyRule);
const { getCompanyRule, putSortCompanyRule, intParamGet } = store_companyRule;

const store_category = useCategoryStore();
const { param_getCategory, data_getCategory } = storeToRefs(store_category);
const { getFrontCategory, intParamGetCategory } = store_category;

const session_param_get = JSON.parse(sessionStorage.getItem("param-get"));
onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");

  param_getCategory.value.ParameterType = "CompanyRuleType";

  param_get.value.IsPage = false;
  await Promise.all([getCompanyRule(), getFrontCategory()]);
  dataTrans();
  await getCompanyRule();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  if (data_get.value?.sortData?.reviewStatus === "Reviewing") {
    param_get.value.Category = data_get.value.sortData.filterCriteriaOne;
  } else if (session_param_get) {
    param_get.value.Category = session_param_get.Category
      ? session_param_get.Category
      : "01";
  } else if (!session_param_get) {
    param_get.value.Category = "01";
  }
}

onUnmounted(() => {
  intParamGet();
  intParamPostReview();
  intParamReSort();
  intParamGetCategory();

  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "CompanyRule");
});

// sort -------
const sort = () => {};

const refresh = async () => {
  if (!param_get.value.Category) {
    data_get.value.infos = [];
    return;
  }

  document.querySelector("body").classList.add("play", "load");
  await getCompanyRule();
  document.querySelector("body").classList.remove("play", "load");
};

// submit -------
const sortSubmit = async () => {
  if (status_reviewing.value) return;
  document.querySelector("body").classList.add("play", "save");

  sortDataTrans();

  const { data } = await putSortCompanyRule();
  if (!data.status) {
    put_errorMessage.value = data.errorMessage;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "CompanyRuleList" });

  document.querySelector("body").classList.remove("play", "save");
};

function sortDataTrans() {
  data_get.value.infos.forEach((item, itemIndex) => {
    const target = {
      backStageId: item.companyRuleBackStageId,
      sort: itemIndex + 1,
    };

    param_sort.value.sortDataList[itemIndex] = { ...target };
  });

  param_sort.value.category = param_get.value.Category;
}

const reviewSubmit = async () => {
  document.querySelector("body").classList.add("play", "save");

  param_postReview.value.reviewList[0].reviewBackStageId = 0;
  param_postReview.value.reviewList[0].isSortReview = true;

  const res = await postReviewCompanyRule();

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "CompanyRuleList" });
  document.querySelector("body").classList.remove("play", "save");
};

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { param_postReview } = storeToRefs(store_review);
const { postReviewCompanyRule, intParamPostReview } = store_review;
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

const reviewState = computed(
  () =>
    isReview &&
    data_get.value?.sortData?.reviewStatus === "Reviewing" &&
    (isSuperManager ||
      userDepartment === data_get.value.info?.departmentCode ||
      !data_get.value.info?.departmentCode)
);

const status_reviewing = computed(
  () => data_get?.value?.sortData?.reviewStatus === "Reviewing"
);

// re version ------
const store_reVersion = useReVersionStore();
const { param_reSort } = storeToRefs(store_reVersion);
const { reSortCompanyRule, intParamReSort } = store_reVersion;

const editReviewFailed = computed(
  () =>
    data_get.value?.sortData?.behaviorType === "Edit" &&
    data_get.value?.sortData?.reviewStatus === "ReviewFailed"
);

const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));
const reVerPermission = computed(() => {
  if (isSuperManager) return true;
  else if (isReview) return false;
  else return true;
});

const reVerSort = () => {
  showConfirmLightBox.value = true;

  param_reSort.value.filterCriteriaOne =
    data_get.value.sortData.filterCriteriaOne;
};

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// -------
const categoryTrans = (optionID) => {
  const target = data_getCategory.value.infos.find(
    (item) => item.value === optionID
  );

  if (target) return target.text_CN;
  else return "未分類";
};

const statusText = computed(() => {
  if (!param_get.value.Category) return "請選擇分類";
  return "";
});

</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reSortCompanyRule"
    :Fn_param1="param_reSort"
    nextRouteName="CompanyRuleList"
  >
    <template #title>是否恢復成線上版本?</template>
    <template #text>恢復後，現有資料將無法恢復</template>
  </ConfirmLightBox>

  <LightBox name="warnLightBox" :lightShow="showLightBox">
    <template #sayTitle>{{ put_errorMessage }}</template>

    <template #btnBox>
      <div class="btnBox">
        <router-link
          to=""
          title="關閉"
          class="btn grayLight"
          @click="showLightBox = false"
        >
          <SvgImg name="del"></SvgImg>關閉
        </router-link>
      </div>
    </template>
  </LightBox>

  <div
    v-if="data_get.status"
    class="Card"
    :class="{ noEdit: status_reviewing || (isReview && !isSuperManager) }"
  >
    <CalloutReview
      class="col-lg-12 mb-1d5rem"
      :frontHasData="data_get?.sortData?.reviewStatus === 'ReviewSuccess'"
      :isReview="isReview"
      :reviewInfo="data_get.sortData"
    />

    <div class="searchBox">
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

            <Icons name="rightArrow" />
          </label>
        </div>
        <p v-show="statusText" class="c_remind">{{ statusText }}</p>
      </div>
    </div>

    <div v-if="param_get.Category" class="tableListBox mb-1d5rem">
      <table>
        <thead>
          <tr>
            <th class="w-1rem"></th>
            <th class="">分類</th>
            <th class="">項目</th>
            <th class="tc">中文版檔案</th>
            <th class="tc">英文版檔案</th>
          </tr>
        </thead>

        <template v-if="data_get.infos?.length">
          <DD
            v-model="data_get.infos"
            group="list"
            handle=".dragSpotBox"
            item-key="companyRuleSort"
            tag="tbody"
            :animation="100"
            :force-fallback="true"
            :scroll-sensitivity="2000"
            :disabled="status_reviewing || (isReview && !isSuperManager)"
            @change="sort()"
          >
            <template #item="{ element: item }">
              <tr>
                <td :class="{ dragSpotBox: !status_reviewing }">
                  <Icons name="spots" class="dragSpot" />
                </td>

                <td>{{ categoryTrans(item.category) }}</td>
                <td>{{ item.title_CN }}</td>
                <td>
                  <Icons v-if="item.file_CN" name="check" class="c_light" />
                </td>
                <td>
                  <Icons v-if="item.file_ENG" name="check" class="c_light" />
                </td>
              </tr>
            </template>
          </DD>
        </template>

        <tbody v-else>
          <tr>
            <td colspan="5">
              <p class="listEmpty">- 無資料 -</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ReviewBoxSort
      v-if="reviewState"
      class="mb-1d5rem"
      @formSubmit="reviewSubmit()"
    />

    <div class="btnBox editBtn">
      <button
        v-if="editReviewFailed && reVerPermission"
        title="恢復成線上版"
        class="btn blueLight"
        @click="reVerSort()"
      >
        <SvgImg name="return"></SvgImg>恢復成線上版
      </button>

      <button
        v-if="
          edit_actionBtnName(
            reviewState,
            data_get?.sortData?.reviewStatus,
            isSuperManager,
            isReview
          )
        "
        class="btn green save"
        form="reviewBoxSort"
        :title="
          edit_actionBtnName(
            reviewState,
            data_get?.sortData?.reviewStatus,
            isSuperManager
          )
        "
        :type="status_reviewing ? 'submit' : 'button'"
        @click="sortSubmit()"
      >
        <SvgImg name="upload" />
        {{
          edit_actionBtnName(
            reviewState,
            data_get?.sortData?.reviewStatus,
            isSuperManager
          )
        }}
      </button>

      <router-link
        :to="{ name: 'CompanyRuleList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" src="@/assets/style/searchBox.scss" scoped />
<style lang="scss" scoped>
.sortable-drag {
  // transform: rotate(5deg);
  // transition: transform 0.2s;
}
.sortable-ghost {
  position: relative;
}
.sortable-ghost::after {
  content: "";
  position: absolute;
  inset: 0 0 0 0;
  background-color: rgba(#eee, 0.9);
  // border-radius: 0.5rem;
}

.dragSpotBox {
  cursor: move;
}
.dragSpot {
  width: 0.5rem;
  color: currentColor;
}

.btnBox.editBtn {
  padding: 0;
}
</style>
