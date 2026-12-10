<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useGeneralStore } from "@/stores/General";
import { useReVersionStore } from "@/stores/ReVersion";
import { useReviewData } from "@/stores/Review";
import { useStewardshipPrinciple } from "@/stores/FnPage/StewardshipPrinciple";

import CalloutReview from "@/components/callout/CalloutReview.vue";
import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import Icons from "@/components/icons/Icons.vue";
import LightBox from "@/components/LightBox.vue";
import ReviewBoxSort from "@/components/review/ReviewBoxSort.vue";
import SvgImg from "@/components/Svg.vue";

import DD from "vuedraggable";
import dayjs from "dayjs";

const router = useRouter();

const store_common = useCommonData();
const { dropdown_formDownload } = storeToRefs(store_common);
const { getDropdownFormDownload } = store_common;

const store_general = useGeneralStore();
const { generalYearRange, showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, edit_actionBtnName } = store_general;

const store_stewardshipPrinciple = useStewardshipPrinciple();
const { param_get, data_get, param_sort } = storeToRefs(
  store_stewardshipPrinciple
);
const { getStewardshipPrinciple, putSortStewardshipPrinciple, intParamGet } =
  store_stewardshipPrinciple;

const session_param_get = JSON.parse(sessionStorage.getItem("param-get"));
onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");

  param_get.value.IsPage = false;
  await Promise.all([getDropdownFormDownload(), getStewardshipPrinciple()]);
  dataTrans();
  await getStewardshipPrinciple();

  document.querySelector("body").classList.remove("play", "load");
});

const currentYear = dayjs().year();
function dataTrans() {
  if (data_get.value?.sortData?.reviewStatus === "Reviewing") {
    param_get.value.Year = data_get.value.sortData.filterCriteriaOne;
  } else if (session_param_get) {
    param_get.value.Year = session_param_get.Year
      ? session_param_get.Year
      : currentYear;
  } else if (!session_param_get) {
    param_get.value.Year = currentYear;
  }
}

onUnmounted(() => {
  intParamGet();
  intParamPostReview();
  intParamReSort();

  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "StewardshipPrinciple");
});

// sort -------
const sort = () => {};

const refresh = async () => {
  if (!param_get.value.Year) {
    data_get.value.infos = [];
    return;
  }

  document.querySelector("body").classList.add("play", "load");
  await getStewardshipPrinciple();
  document.querySelector("body").classList.remove("play", "load");
};

const statusText = computed(() => {
  if (!param_get.value.Year) return "請選擇分類";

  return "";
});

// submit -------
const sortSubmit = async () => {
  if (status_reviewing.value) return;
  document.querySelector("body").classList.add("play", "save");

  sortDataTrans();

  const { data } = await putSortStewardshipPrinciple();
  if (!data.status) {
    put_errorMessage.value = data.errorMessage;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "StewardshipPrincipleList" });

  document.querySelector("body").classList.remove("play", "save");
};

function sortDataTrans() {
  data_get.value.infos.forEach((item, itemIndex) => {
    const target = {
      backStageId: item.stewardshipPrincipleBackStageId,
      sort: itemIndex + 1,
    };

    param_sort.value.sortDataList[itemIndex] = { ...target };
  });

  param_sort.value.year = param_get.value.Year;
}

const reviewSubmit = async () => {
  document.querySelector("body").classList.add("play", "save");

  param_postReview.value.reviewList[0].reviewBackStageId = 0;
  param_postReview.value.reviewList[0].isSortReview = true;

  const res = await postReviewStewardshipPrinciple();

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "StewardshipPrincipleList" });
  document.querySelector("body").classList.remove("play", "save");
};

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { param_postReview } = storeToRefs(store_review);
const { postReviewStewardshipPrinciple, intParamPostReview } = store_review;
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
  () =>
    data_get?.value?.sortData?.reviewStatus === "Reviewing" ||
    (isReview && !isSuperManager)
);

// re version ------
const store_reVersion = useReVersionStore();
const { param_reSort } = storeToRefs(store_reVersion);
const { reSortStewardshipPrinciple, intParamReSort } = store_reVersion;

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
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reSortStewardshipPrinciple"
    :Fn_param1="param_reSort"
    nextRouteName="StewardshipPrincipleList"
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
    :class="{ noEdit: status_reviewing }"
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
          <span class="sTitle">年份</span>
          <label>
            <select v-model="param_get.Year" @change="refresh()">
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

        <p v-show="statusText" class="c_remind">{{ statusText }}</p>
      </div>
    </div>

    <div v-if="param_get.Year" class="tableListBox mb-1d5rem">
      <table>
        <thead>
          <tr>
            <th class="w-1rem"></th>
            <th class="year tc">年份</th>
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
            item-key="stewardshipPrincipleSort"
            tag="tbody"
            :animation="100"
            :force-fallback="true"
            :scroll-sensitivity="2000"
            :disabled="status_reviewing"
            @change="sort()"
          >
            <template #item="{ element: item }">
              <tr>
                <td :class="{ dragSpotBox: !status_reviewing }">
                  <Icons name="spots" class="dragSpot" />
                </td>

                <td class="tc">{{ item.year }}</td>
                <td class="">{{ item.title_CN }}</td>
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
        :to="{ name: 'StewardshipPrincipleList' }"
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
