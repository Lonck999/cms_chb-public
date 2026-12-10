<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useGeneralStore } from "@/stores/General.js";
import { useReviewData } from "@/stores/Review";
import { useReVersionStore } from "@/stores/ReVersion";
import { useCategoryStore } from "@/stores/FnPage/Category";

import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import LightBox from "@/components/LightBox.vue";
import ReviewBoxDropdown from "@/components/review/ReviewBoxDropdown.vue";
import SvgImg from "@/components/Svg.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();
const route = useRoute();

const props = defineProps({
  ParameterType: String,
  routeHead: String,
});

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit, edit_actionBtnName } = store_general;

const store_category = useCategoryStore();
const { param_put, param_get, data_get } = storeToRefs(store_category);
const { getCategory, putCategory, intParamGet } = store_category;

const colorFnDisplay = ref(true);
switch (props.routeHead) {
  case "CompanyFormType":
  case "CompanyRuleType":
    colorFnDisplay.value = false;
    break;

  default:
    break;
}
const currentBackStageId = Number(route.params.id);

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");

  param_get.value.DropDownParameterId = currentBackStageId;
  param_get.value.ParameterType = props.ParameterType;
  await Promise.all([getCategory()]);
  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  param_put.value = JSON.parse(JSON.stringify(data_get.value.info));
  if (!param_put.value.colorCode) param_put.value.colorCode = "#eeeeee";
}

onUnmounted(() => {
  intParamGet();
  intParamPostReviewDropdown();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, props.routeHead);
});

// form rules -------
const schema = Yup.object().shape({
  parameterName_CN: Yup.string().required("請輸入分類名稱"),
});

// submit -------
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  if (reviewState.value) {
    param_postReviewDropdown.value.dropDowns[0].reviewDropDownId =
      currentBackStageId;
    param_postReviewDropdown.value.parameterType = props.ParameterType;

    const res = await postReviewDropdown();
  } else {
    const { data } = await putCategory();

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
    : router.push({ name: `${props.routeHead}List` });

  document.querySelector("body").classList.remove("play", "add");
};

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { param_postReviewDropdown } = storeToRefs(store_review);
const { postReviewDropdown, intParamPostReviewDropdown } = store_review;
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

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
const { reCategory } = store_reVersion;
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

// color -------
const colorPick = (event) => {
  const target = event.target.value;
  param_put.value.colorCode = target;
};

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reCategory"
    :Fn_param1="currentBackStageId"
    :nextRouteName="`${routeHead}List`"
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
    :class="{ noEdit: param_put.reviewStatus === 'Reviewing' || (isReview && !isSuperManager)}"
  >
    <Form
      class="editBox"
      id="categoryEdit"
      name="categoryEdit"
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
          :frontHasData="!!param_put.isFront"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">分類名稱</span></label>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.parameterName_CN }"
            >
              <span class="sTitle">繁中*</span>
              <Field
                type="text"
                name="parameterName_CN"
                v-model="param_put.parameterName_CN"
                placeholder="分類名稱"
              />
              <p class="errorMessage" v-show="errors.parameterName_CN">
                {{ errors.parameterName_CN }}
              </p>
            </label>

            <label class="textType col-lg-12">
              <span class="sTitle">English</span>
              <input
                type="text"
                placeholder="category name"
                v-model="param_put.parameterName_ENG"
              />
            </label>
          </div>
        </div>

        <div v-if="colorFnDisplay" class="col-lg-6">
          <p class="sTitle mb-0d75rem">分類顏色</p>

          <label
            class="colorPicker mb-0d75rem"
            :style="{ backgroundColor: param_put.colorCode }"
          >
            <input type="color" name="color" @input="colorPick($event)" />
          </label>

          <label class="textType col-lg-12 mb-0d25rem">
            <input
              type="text"
              v-model="param_put.colorCode"
              placeholder="分類顏色"
            />
          </label>
          <p class="remind">請填入 HEX 色碼</p>
        </div>

        <ReviewBoxDropdown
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
        form="categoryEdit"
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
        :to="{ name: `${routeHead}List` }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<!-- <style lang="scss" scoped src="@/assets/style/searchBox.scss"></style> -->
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
