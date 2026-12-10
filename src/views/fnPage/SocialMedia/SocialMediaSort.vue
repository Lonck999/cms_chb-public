<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { useCloned } from "@vueuse/core";

import { useCommonData } from "@/stores/common";
import { useGeneralStore } from "@/stores/General";
import { useReVersionStore } from "@/stores/ReVersion";
import { useReviewData } from "@/stores/Review";
import { useSocialMediaStore } from "@/stores/FnPage/SocialMedia";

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
const { dropdown_socialMediaType } = storeToRefs(store_common);
const { getSocialMediaType } = store_common;

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, edit_actionBtnName } = store_general;

const store_socialMedia = useSocialMediaStore();
const { param_get, data_get, param_sort } = storeToRefs(store_socialMedia);
const { getSocialMedia, intParamGet, putSortSocialMedia } = store_socialMedia;

// const { cloned: param_getTop, sync: intParamGetTop } = useCloned(int_param_get);
// const { cloned: param_getBottom, sync: intParamGetNormal } =
//   useCloned(int_param_get);

// param_getTop.value.isTop = true;
// param_getBottom.value.isTop = false;

// const data_getTop = ref({});
// const data_getBottom = ref({});

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");

  param_get.value.IsPage = false;
  param_get.value.IsTop = false;

  await Promise.all([getSocialMediaType(), getSocialMedia()]);
  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  if (!data_get.value?.info) return;
  data_get.value.infos.forEach((item) => {
    if (!item.link) return;
    item.link = urlTrans(item.link);
  });
}

function urlTrans(URL) {
  const youtubeID = URL.split("/").at(-1).split("=").at(-1);
  return "https://img.youtube.com/vi/" + youtubeID + "/0.jpg";
}

onUnmounted(() => {
  intParamGet();
  intParamPostReview();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "SocialMedia");
});

// type trans -------
const mediaType = (ID) => {
  const target = dropdown_socialMediaType.value.find(
    (item) => item.value === ID
  );

  if (target) return target.text_CN;
  else return "-";
};

// sort -------
const sort = () => {};

// submit -------
const sortSubmit = async () => {
  if (status_reviewing.value) return;
  document.querySelector("body").classList.add("play", "save");

  sortDataTrans();

  const { data } = await putSortSocialMedia();

  if (!data.status) {
    put_errorMessage.value = data.errorMessage;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "SocialMediaList" });

  document.querySelector("body").classList.remove("play", "save");
};

function sortDataTrans() {
  data_get.value.infos.forEach((item, itemIndex) => {
    const target = {
      backStageId: item.socialMediaBackStageId,
      sort: itemIndex + 1,
    };

    param_sort.value.sortDataList[itemIndex] = { ...target };
  });
}

const reviewSubmit = async () => {
  document.querySelector("body").classList.add("play", "save");

  param_postReview.value.reviewList[0].reviewBackStageId = 0;
  param_postReview.value.reviewList[0].isSortReview = true;

  const res = await postReviewSocialMedia();

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "SocialMediaList" });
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
const { postReviewSocialMedia, intParamPostReview } = store_review;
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
const editReviewFailed = computed(
  () =>
    data_get.value?.sortData?.behaviorType === "Edit" &&
    data_get.value?.sortData?.reviewStatus === "ReviewFailed"
);

const store_reVersion = useReVersionStore();
const { param_reSort } = storeToRefs(store_reVersion);
const { reSortSocialMedia } = store_reVersion;

const reVerSort = () => {
  showConfirmLightBox.value = true;
};
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reSortSocialMedia"
    nextRouteName="SocialMediaList"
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

    <div class="tableListBox mb-1d5rem">
      <table>
        <thead>
          <tr>
            <th class="w-1rem"></th>
            <td class="w120 tc">日期</td>
            <td class="w100 tc">分類</td>
            <td class="img">縮圖</td>
            <td class="grow">標題</td>
          </tr>
        </thead>

        <DD
          v-model="data_get.infos"
          group="list"
          handle=".dragSpotBox"
          item-key="socialMediaSort"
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

              <td class="w120 tc">
                {{ item.date ? dayjs(item.date).format("YYYY/MM/DD") : "-" }}
              </td>
              <td class="w100 tc">
                {{ mediaType(item.socialMediaTypeId) }}
              </td>

              <td class="img">
                <p><img :src="item.link" alt="youtube thumbnail" /></p>
              </td>

              <td class="grow">{{ item.title_CN }}</td>

              <!-- <td class="">{{ item.title_CN }}</td>
              <td class="">{{ item.subTitle_CN }}</td>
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
              </td> -->
            </tr>
          </template>
        </DD>

        <tbody v-show="!data_get.infos?.length">
          <tr>
            <td colspan="5"><p class="listEmpty">- 無資料 -</p></td>
          </tr>
        </tbody>
      </table>
    </div>

    <ReviewBoxSort v-if="reviewState" @formSubmit="reviewSubmit()" />

    <div class="btnBox editBtn">
      <button
        v-if="editReviewFailed && isReview"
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
        <SvgImg name="upload"></SvgImg>
        {{
          edit_actionBtnName(
            reviewState,
            data_get?.sortData?.reviewStatus,
            isSuperManager
          )
        }}
      </button>

      <router-link
        :to="{ name: 'SocialMediaList' }"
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
</style>
