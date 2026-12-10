<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useSocialMediaStore } from "@/stores/FnPage/SocialMedia.js";
import { useReviewData } from "@/stores/Review";
import { useGeneralStore } from "@/stores/General";
import { useCommonData } from "@/stores/common";
import { useReVersionStore } from "@/stores/ReVersion";

import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import LightBox from "@/components/LightBox.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import SvgImg from "@/components/Svg.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import { useCloned } from "@vueuse/core";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";

const router = useRouter();
const route = useRoute();

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const {
  leaveSettingPage,
  dateFormat,
  dateTrans,
  onInvalidSubmit,
  edit_actionBtnName,
} = store_general;

const store_common = useCommonData();
const { dropdown_socialMediaType } = storeToRefs(store_common);
const { getSocialMediaType } = store_common;

const store_socialMedia = useSocialMediaStore();
const { param_get, data_get, param_put } = storeToRefs(store_socialMedia);
const { getSocialMedia, putSocialMedia, intParamGet } = store_socialMedia;

const currentBackStageId = Number(route.params.id);

const show_previewLightbox = ref(false);
onMounted(async () => {
  document.querySelector("body").classList.add("play", "add");
  param_get.value.socialMediaBackStageId = currentBackStageId;
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;

  await Promise.all([getSocialMediaType(), getSocialMedia()]);

  dataTrans();
  document.querySelector("body").classList.remove("play", "add");
});

function dataTrans() {
  Object.assign(param_put.value, data_get.value.info);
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

// -------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      title_CN: Yup.string().required("請輸入標題"),
      link: Yup.string().required("請輸入連結"),
    });
  }
});

const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "save");

  if (reviewState.value) await postReviewSocialMedia();
  else {
    if (param_put.value.date)
      param_put.value.date = dateTrans(param_put.value.date);

    const { data } = await putSocialMedia();

    if (!data.status) {
      put_errorMessage.value = data.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    }
  }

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
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

const store_review = useReviewData();
const { postReviewSocialMedia, intParamPostReview } = store_review;

const reviewState = computed(
  () =>
    isReview &&
    param_put.value?.reviewStatus === "Reviewing" &&
    (isSuperManager ||
      userDepartment === data_get.value.info?.departmentCode ||
      !data_get.value.info?.departmentCode)
);

// re version ------
const store_reVersion = useReVersionStore();
const { reSocialMedia } = store_reVersion;
const editReviewFailed = computed(
  () =>
    data_get.value?.info?.behaviorType === "Edit" &&
    data_get.value?.info?.reviewStatus === "ReviewFailed"
);

const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));
const reVerPermission = computed(() => {
  if (isSuperManager) return true;
  else if (isReview) return false;
  else return true;
});

// preview -------
const openPreview = (i) => {
  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.removeItem("previewDataType");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_put.value));
  localStorage.setItem(
    "previewDataType",
    JSON.stringify(
      dropdown_socialMediaType.value.find(
        (item) => item.value === param_put.value.socialMediaTypeId
      )
    )
  );
};

const closeEvent = () => {
  show_previewLightbox.value = false;
  sessionStorage.removeItem("fromReviewSet");
};
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reSocialMedia"
    :Fn_param1="currentBackStageId"
    nextRouteName="currentPage"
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

  <LightBoxPure
    deleteIcon
    :lightShow="show_previewLightbox"
    @close="closeEvent"
    @click.self="closeEvent"
    mainBoxWidth="430px"
    mainBoxHeight="256px"
  >
    <template #default>
      <div class="preview_lightBox">
        <p>請點選預覽按鈕查看畫面</p>
        <div class="btnBox editBtn">
          <router-link
            class="btn yellow"
            :to="{ name: 'PreviewFnPage' }"
            target="_blank"
            @click="openPreview(18)"
          >
            <SvgImg name="search"></SvgImg>預覽
          </router-link>
        </div>
      </div>
    </template>
  </LightBoxPure>

  <div
    v-if="data_get.status"
    class="Card"
    :class="{
      noEdit:
        param_put.reviewStatus === 'Reviewing' || (isReview && !isSuperManager),
    }"
  >
    <Form
      class="editBox"
      id="socialMediaEdit"
      name="socialMediaEdit"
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
          :frontHasData="!!param_put.socialMediaId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-6">
          <div class="selectBox">
            <span class="sTitle">分類</span>
            <label>
              <!-- <select v-model="param_post?.category"> -->
              <select v-model="param_put.socialMediaTypeId">
                <option
                  v-for="category in dropdown_socialMediaType"
                  :key="category.value"
                  :value="category.value"
                >
                  {{ category.text_CN }}
                </option>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div>

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">標題*</span></label>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.title_CN }"
            >
              <span class="sTitle">繁中*</span>
              <Field
                type="text"
                name="title_CN"
                v-model="param_put.title_CN"
                placeholder="必填"
              />
              <p v-show="errors.title_CN" class="errorMessage">
                {{ errors.title_CN }}
              </p>
            </label>

            <label class="textType col-lg-12">
              <span class="sTitle">English</span>
              <input
                type="text"
                v-model="param_put.title_ENG"
                placeholder="English"
            /></label>
          </div>
        </div>

        <div class="col-lg-6">
          <span class="sTitle">外部連結*</span>
          <label class="textType col-lg-12" :class="{ errorType: errors.link }">
            <Field
              type="text"
              name="link"
              v-model="param_put.link"
              placeholder="必填"
            />
            <p v-show="errors.link" class="errorMessage">
              {{ errors.link }}
            </p>
          </label>
        </div>

        <div class="col-lg-6">
          <div class="textType">
            <span class="sTitle">日期</span>
            <div class="timeType">
              <Datepicker
                v-model="param_put.date"
                class="date_picker_fit"
                :enableTimePicker="false"
                :clearable="false"
                :format="dateFormat"
                autoApply
                hideOffsetDates
                placeholder="日期"
              />
            </div>
          </div>
        </div>

        <ReviewBox
          v-if="reviewState"
          class="col-lg-12"
          :currentBackStageId="currentBackStageId"
          :errors="errors"
          :behaviorType="param_put.behaviorType"
        />
      </div>
    </Form>

    <div class="btnBox editBtn">
      <button
        v-if="editReviewFailed && reVerPermission"
        type="button"
        title="恢復成線上版"
        class="btn blueLight"
        @click="showConfirmLightBox = true"
      >
        <SvgImg name="return"></SvgImg>恢復成線上版
      </button>

      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewFnPage' }"
        target="_blank"
        @click="openPreview(18)"
      >
        <SvgImg name="search"></SvgImg>預覽
      </router-link>
      <button
        v-if="
          edit_actionBtnName(
            reviewState,
            param_put.reviewStatus,
            isSuperManager,
            isReview
          )
        "
        type="submit"
        :title="
          edit_actionBtnName(
            reviewState,
            param_put.reviewStatus,
            isSuperManager
          )
        "
        class="btn green save"
        form="socialMediaEdit"
      >
        <SvgImg name="upload"></SvgImg>
        {{
          edit_actionBtnName(
            reviewState,
            param_put.reviewStatus,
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

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
