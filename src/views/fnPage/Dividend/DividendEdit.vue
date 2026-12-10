<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, useRoute, onBeforeRouteLeave } from "vue-router";

import { useGeneralStore } from "@/stores/General.js";
import { useDividendStore } from "@/stores/FnPage/Dividend.js";
import { useReviewData } from "@/stores/Review";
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
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";

const store_general = useGeneralStore();
const { generalYearRange, showConfirmLightBox } = storeToRefs(store_general);
const {
  numberOnly,
  dateFormat,
  dateTrans,
  leaveSettingPage,
  onInvalidSubmit,
  edit_actionBtnName,
} = store_general;

const store_dividend = useDividendStore();
const { param_get, param_put, data_get } = storeToRefs(store_dividend);
const { getDividend, putDividend, intParamGet } = store_dividend;

const router = useRouter();
const route = useRoute();

const currentBackStageId = Number(route.params.id);

const show_previewLightbox = ref(false);
onMounted(async () => {
  document.querySelector("body").classList.add("play", "add");
  param_get.value.DividendBackStageId = currentBackStageId;
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await getDividend();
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
  leaveSettingPage(to, "Dividend");
});

// -----------------------------------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      exDividendDate: Yup.mixed().test(
        "time_required",
        "此為必填欄位",
        (value) => true // hack ---
      ),
    });
    // return Yup.object().shape({
    //   exDividendDate: Yup.mixed().test(
    //     "time_required",
    //     "此為必填欄位",
    //     (value) => param_put.value.exDividendDate
    //   ),
    //   exRightDate: Yup.mixed().test(
    //     "time_required",
    //     "此為必填欄位",
    //     (value) => param_put.value.exRightDate
    //   ),
    //   releaseDate: Yup.mixed().test(
    //     "time_required",
    //     "此為必填欄位",
    //     (value) => param_put.value.releaseDate
    //   ),
    //   listingDate: Yup.mixed().test(
    //     "time_required",
    //     "此為必填欄位",
    //     (value) => param_put.value.listingDate
    //   ),
    //   cashDividend: Yup.mixed().test(
    //     "numberRequired",
    //     "此為必填欄位",
    //     (value) => !!value
    //   ),
    //   stockDividend: Yup.mixed().test(
    //     "numberRequired",
    //     "此為必填欄位",
    //     (value) => !!value
    //   ),
    // });
  }
});

const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  if (reviewState.value) await postReviewDividend();
  else {
    param_put.value.exDividendDate = dateTrans(param_put.value.exDividendDate);
    param_put.value.exRightDate = dateTrans(param_put.value.exRightDate);
    param_put.value.releaseDate = dateTrans(param_put.value.releaseDate);
    param_put.value.listingDate = dateTrans(param_put.value.listingDate);

    const { data } = await putDividend();
    if (!data.status) {
      put_errorMessage.value = data.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    }
  }

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "DividendList" });

  document.querySelector("body").classList.remove("play", "add");
};

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { postReviewDividend, intParamPostReview } = store_review;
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
const { reDividend } = store_reVersion;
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
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_put.value));
};

const closeEvent = () => {
  show_previewLightbox.value = false;
  sessionStorage.removeItem("fromReviewSet");
};
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reDividend"
    :Fn_param1="currentBackStageId"
    nextRouteName="DividendList"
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
            @click="openPreview(17)"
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
    :class="{ noEdit: param_put.reviewStatus === 'Reviewing' || (isReview && !isSuperManager)}"
  >
    <Form
      class="editBox"
      id="dividendEdit"
      name="dividendEdit"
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
          :frontHasData="!!param_put.dividendId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-12">
          <div class="selectBox">
            <span class="sTitle">年份</span>
            <label>
              <select v-model="param_put.year">
                <template v-for="year in generalYearRange" :key="year">
                  <option :value="year">{{ year }}</option>
                </template>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="textType" :class="{ errorType: errors.exDividendDate }">
            <span class="sTitle">除息日</span>
            <div class="timeType">
              <Field type="date" v-slot="{ field }" name="exDividendDate">
                <Datepicker
                  v-model="param_put.exDividendDate"
                  v-bind="field"
                  class="date_picker_fit"
                  :enableTimePicker="false"
                  :clearable="false"
                  :format="dateFormat"
                  autoApply
                  hideOffsetDates
                  placeholder="日期"
                />
              </Field>
            </div>
            <p v-show="errors.exDividendDate" class="errorMessage">
              {{ errors.exDividendDate }}
            </p>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="textType" :class="{ errorType: errors.exRightDate }">
            <span class="sTitle">除權日</span>
            <div class="timeType">
              <Field type="date" v-slot="{ field }" name="exRightDate">
                <Datepicker
                  v-model="param_put.exRightDate"
                  v-bind="field"
                  class="date_picker_fit"
                  :enableTimePicker="false"
                  :clearable="false"
                  :format="dateFormat"
                  autoApply
                  hideOffsetDates
                  placeholder="日期"
                />
              </Field>
            </div>
            <p v-show="errors.exRightDate" class="errorMessage">
              {{ errors.exRightDate }}
            </p>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="textType" :class="{ errorType: errors.releaseDate }">
            <span class="sTitle">發放日</span>
            <div class="timeType">
              <Field type="date" v-slot="{ field }" name="releaseDate">
                <Datepicker
                  v-model="param_put.releaseDate"
                  v-bind="field"
                  class="date_picker_fit"
                  :enableTimePicker="false"
                  :clearable="false"
                  :format="dateFormat"
                  autoApply
                  hideOffsetDates
                  placeholder="日期"
                />
              </Field>
            </div>
            <p v-show="errors.releaseDate" class="errorMessage">
              {{ errors.releaseDate }}
            </p>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="textType" :class="{ errorType: errors.listingDate }">
            <span class="sTitle">上市日</span>
            <div class="timeType">
              <Field type="date" v-slot="{ field }" name="listingDate">
                <Datepicker
                  v-model="param_put.listingDate"
                  v-bind="field"
                  class="date_picker_fit"
                  :enableTimePicker="false"
                  :clearable="false"
                  :format="dateFormat"
                  autoApply
                  hideOffsetDates
                  placeholder="日期"
                />
              </Field>
            </div>
            <p v-show="errors.listingDate" class="errorMessage">
              {{ errors.listingDate }}
            </p>
          </div>
        </div>

        <div class="col-lg-6">
          <span class="sTitle">現金股利</span>
          <label
            class="textType col-lg-12"
            :class="{ errorType: errors.cashDividend }"
          >
            <Field
              type="text"
              name="cashDividend"
              v-model.number="param_put.cashDividend"
              placeholder="必填"
              @keypress="numberOnly($event)"
            />
            <p v-show="errors.cashDividend" class="errorMessage">
              {{ errors.cashDividend }}
            </p>
          </label>
        </div>

        <div class="col-lg-6">
          <span class="sTitle">股票股利</span>
          <label
            class="textType col-lg-12"
            :class="{ errorType: errors.stockDividend }"
          >
            <Field
              type="text"
              name="stockDividend"
              v-model.number="param_put.stockDividend"
              placeholder="必填"
              @keypress="numberOnly($event)"
            />
            <p v-show="errors.stockDividend" class="errorMessage">
              {{ errors.stockDividend }}
            </p>
          </label>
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
      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewFnPage' }"
        target="_blank"
        @click="openPreview(17)"
      >
        <SvgImg name="search"></SvgImg>預覽
      </router-link>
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
        form="dividendEdit"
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
        :to="{ name: 'DividendList' }"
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
