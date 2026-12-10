<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { storeToRefs } from "pinia";
import { useCloned } from "@vueuse/core";

import { useStructure } from "@/stores/Structure";
import { useKeyVisualData } from "@/stores/KeyVisual";
import { useReviewData } from "@/stores/Review";
import { useGeneralStore } from "@/stores/General";
import { useReVersionStore } from "@/stores/ReVersion";

import SvgImg from "@/components/Svg.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();
const route = useRoute();

// -------
const store_banner = useKeyVisualData();
const { param_getCategory, param_putCategory, data_getCategory } =
  storeToRefs(store_banner);
const { getBannerCategory, putBannerCategory, intParamGetCategory } =
  store_banner;

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit, edit_actionBtnName } = store_general;

const currentBackStageId = Number(route.params.id);

onMounted(async () => {
  document.querySelector("body").classList.add("play", "add");

  param_getCategory.value.KeyVisualCategoryBackStageId = currentBackStageId;
  await getBannerCategory();
  dataTrans();

  document.querySelector("body").classList.remove("play", "add");
});

function dataTrans() {
  if (!data_getCategory.value.status) return;
  Object.assign(param_putCategory.value, data_getCategory.value.info);
}

onUnmounted(() => {
  intParamGetCategory();
  intParamPostReview();
  data_getCategory.value = {};
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "Banner");
});

// ----------------------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      title_CN: Yup.string().required("請填入分類名稱"),
      title_ENG: Yup.string().required("請填入分類英文名稱"),
    });
  }
});

const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "save");

  if (reviewState.value) await postReviewBanner();
  else {
    const { data } = await putBannerCategory();

    if (data.status) {
    } else {
      put_errorMessage.value = data.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    }
  }

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "BannerList" });
  document.querySelector("body").classList.remove("play", "save");
};

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

//Review
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { postReviewBanner, intParamPostReview } = store_review;
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

const reviewState = computed(
  () =>
    isReview &&
    param_putCategory.value?.reviewStatus === "Reviewing" &&
    (isSuperManager ||
      userDepartment === data_getCategory.value.info?.departmentCode ||
      !data_getCategory.value.info?.departmentCode)
);

// re version -------
const store_reVersion = useReVersionStore();
const { reBannerCategory } = store_reVersion;

const editReviewFailed = computed(
  () =>
    data_getCategory.value?.info?.behaviorType === "Edit" &&
    data_getCategory.value?.info?.reviewStatus === "ReviewFailed"
);

const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));
const reVerPermission = computed(() => {
  if (isSuperManager) return true;
  else if (isReview) return false;
  else return true;
});
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reBannerCategory"
    :Fn_param1="currentBackStageId"
    nextRouteName="BannerList"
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
    v-if="data_getCategory.status"
    class="Card"
    :class="{
      noEdit:
        param_putCategory.reviewStatus === 'Reviewing' ||
        (isReview && !isSuperManager),
    }"
  >
    <Form
      class="editBox"
      id="bannerCategoryEdit"
      name="bannerCategoryEdit"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      @keydown.enter.prevent=""
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <CalloutReviewEdit
          class="col-lg-12 statusDisplay"
          :isReview="isReview"
          :reviewInfo="param_putCategory"
        />

        <div class="col-lg-6 d-flex flex-column gap-1rem">
          <label class="textType" :class="{ errorType: errors.title_CN }">
            <span class="sTitle">分類名稱*</span>
            <Field
              type="text"
              name="title_CN"
              placeholder="必填"
              v-model="param_putCategory.title_CN"
            />
            <p class="errorMessage" v-if="errors.title_CN">
              {{ errors.title_CN }}
            </p>
          </label>
        </div>
        <div class="col-lg-6 d-flex flex-column gap-1rem">
          <label class="textType" :class="{ errorType: errors.title_ENG }">
            <span class="sTitle">English*</span>
            <Field
              type="text"
              name="title_ENG"
              placeholder="必填"
              v-model="param_putCategory.title_ENG"
            />
            <p class="errorMessage" v-if="errors.title_ENG">
              {{ errors.title_ENG }}
            </p>
          </label>
        </div>
        <div class="col-lg-6 noEdit">
          <span class="sTitle">狀態</span>
          <div class="btnBox">
            <button
              type="button"
              title="啟用中"
              class="btn greenLight"
              v-if="param_putCategory.isEnable"
              @click="param_putCategory.isEnable = false"
            >
              <SvgImg name="check"></SvgImg>啟用中
            </button>

            <button
              type="button"
              title="停用中"
              class="btn redLight"
              v-else
              @click="param_putCategory.isEnable = true"
            >
              <SvgImg name="stop"></SvgImg>停用中
            </button>
          </div>
        </div>

        <ReviewBox
          v-if="reviewState"
          class="col-lg-12"
          :currentBackStageId="currentBackStageId"
          :errors="errors"
          :behaviorType="param_putCategory.behaviorType"
        />
      </div>
    </Form>

    <div class="btnBox editBtn">
      <button
        v-if="editReviewFailed && reVerPermission"
        title="恢復成線上版"
        class="btn blueLight"
        @click="showConfirmLightBox = true"
      >
        <SvgImg name="return"></SvgImg>恢復成線上版
      </button>

      <button
        v-if="
          edit_actionBtnName(
            reviewState,
            param_putCategory.reviewStatus,
            isSuperManager,
            isReview
          )
        "
        type="submit"
        :title="
          edit_actionBtnName(
            reviewState,
            param_putCategory.reviewStatus,
            isSuperManager
          )
        "
        class="btn green save"
        form="bannerCategoryEdit"
      >
        <SvgImg name="upload"></SvgImg>
        {{
          edit_actionBtnName(
            reviewState,
            param_putCategory.reviewStatus,
            isSuperManager
          )
        }}
      </button>

      <router-link
        :to="{ name: 'BannerList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>

  <ErrorCard v-else :data="data_getCategory" />
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
