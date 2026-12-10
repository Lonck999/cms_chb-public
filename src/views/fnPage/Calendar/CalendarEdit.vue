<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useCalendar } from "@/stores/FnPage/Calendar";
import { useReviewData } from "@/stores/Review";
import { useGeneralStore } from "@/stores/General.js";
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

const route = useRoute();
const router = useRouter();

const store_common = useCommonData();
const { dropdown_calendarType } = storeToRefs(store_common);
const { getCalendarType } = store_common;

const store_calendar = useCalendar();
const { param_get, data_get, param_put } = storeToRefs(store_calendar);
const { getCalendar, putCalendar, intParamGet } = store_calendar;
const currentBackStageId = Number(route.params.id);

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const {
  dateFormat,
  dateTrans,
  leaveSettingPage,
  onInvalidSubmit,
  edit_actionBtnName,
} = store_general;

const show_previewLightbox = ref(false);
onMounted(async () => {
  param_get.value.CalendarBackStageId = currentBackStageId;

  document.querySelector("body").classList.add("play", "add");
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await Promise.all([getCalendarType(), getCalendar()]);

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
  leaveSettingPage(to, "Calendar");
});

// date -------
const clearTime = () => {
  if (new Date(param_put.value.startDate) <= new Date(param_put.value.endDate))
    return;
  param_put.value.endDate = "";
};

// submit -------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      startDate: Yup.mixed().test(
        "time_required",
        "此為必填欄位",
        (value) => param_put.value.startDate
      ),
      // event_CN: Yup.string().required("請填入項目名稱"),
    });
  }
});

const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "save");

  if (reviewState.value) {
    await postReviewCalendar();
  } else {
    param_put.value.startDate = dateTrans(param_put.value.startDate);
    param_put.value.endDate = dateTrans(param_put.value.endDate);

    const { data } = await putCalendar();
    if (!data.status) {
      put_errorMessage.value = data.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    }
  }

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "CalendarList" });

  document.querySelector("body").classList.remove("play", "save");
};

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { postReviewCalendar, intParamPostReview } = store_review;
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
const { reCalendar } = store_reVersion;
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
      dropdown_calendarType.value.find(
        (item) => item.value === param_put.value.calendarType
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
    :Fn_confirm="reCalendar"
    :Fn_param1="currentBackStageId"
    nextRouteName="CalendarList"
  >
    <template #title>是否恢復成線上版本?</template>
    <template #text>恢復後，現有資料將無法恢復</template>
  </ConfirmLightBox>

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
            @click="openPreview(14)"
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
    <!-- <p class="topRemind">*必填</p> -->
    <Form
      class="editBox"
      id="calendarAdd"
      name="calendarAdd"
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
          :frontHasData="!!param_put.calendarId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-12">
          <div class="selectBox mb-1rem">
            <span class="sTitle">項目</span>

            <label>
              <select
                v-model="param_put.calendarType"
                :class="{ selectNull: !param_put.calendarType }"
              >
                <option :value="null">請選擇</option>
                <option
                  v-for="item in dropdown_calendarType"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.text_CN }}
                </option>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>

          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.event_CN }"
            >
              <span class="sTitle">繁中</span>
              <Field
                type="text"
                name="event_CN"
                v-model="param_put.event_CN"
                placeholder="必填"
              />
              <p v-show="errors.event_CN" class="errorMessage">
                {{ errors.event_CN }}
              </p>
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">Event</span>
              <input
                type="text"
                v-model="param_put.event_ENG"
                placeholder="English"
              />
            </label>
          </div>
        </div>

        <!-- <div class="col-lg-12">
          <div class="selectBox">
            <span class="sTitle">分類</span>
            <label>
              <select v-model="param_put.calendarType">
                <option
                  v-for="item in dropdown_calendarType"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.text_CN }}
                </option>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div> -->

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">日期</span></label>
          <div class="laminate">
            <div
              class="textType col-lg-6"
              :class="{ errorType: errors.startDate }"
            >
              <span class="sTitle">開始日*</span>
              <div class="timeType">
                <Field type="date" v-slot="{ field }" name="startDate">
                  <Datepicker
                    v-model="param_put.startDate"
                    v-bind="field"
                    class="date_picker_fit"
                    :enableTimePicker="false"
                    :clearable="false"
                    :format="dateFormat"
                    autoApply
                    hideOffsetDates
                    placeholder="必填"
                    @update:model-value="clearTime()"
                  />
                </Field>
              </div>
              <p v-show="errors.startDate" class="errorMessage">
                {{ errors.startDate }}
              </p>
            </div>
            <div
              class="textType col-lg-6"
              :class="{ disabled: !param_put.startDate }"
            >
              <span class="sTitle">結束日</span>
              <div class="timeType">
                <Datepicker
                  v-model="param_put.endDate"
                  class="date_picker_fit"
                  :enableTimePicker="false"
                  :clearable="false"
                  :format="dateFormat"
                  :minDate="param_put.startDate"
                  autoApply
                  hideOffsetDates
                  placeholder="結束日"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- <div class="col-lg-12">
          <label class="textType"><span class="sTitle">項目</span></label>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.event_CN }"
            >
              <span class="sTitle">繁中*</span>
              <Field
                type="text"
                name="event_CN"
                v-model="param_put.event_CN"
                placeholder="必填"
              />
              <p v-show="errors.event_CN" class="errorMessage">
                {{ errors.event_CN }}
              </p>
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">Event</span>
              <input
                type="text"
                v-model="param_put.event_ENG"
                placeholder="English"
              />
            </label>
          </div>
        </div> -->

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">主辦單位</span></label>
          <div class="laminate">
            <label class="textType col-lg-12">
              <span class="sTitle">繁中</span>

              <input
                type="text"
                v-model="param_put.host_CN"
                placeholder="主辦單位"
              />
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">Host</span>
              <input
                type="text"
                v-model="param_put.host_ENG"
                placeholder="English"
              />
            </label>
          </div>
        </div>

        <div class="col-lg-12">
          <div class="RCBox">
            <span class="sTitle">地點</span>
            <div class="box">
              <label>
                <input
                  v-model="param_put.place"
                  type="radio"
                  name="type"
                  value="online"
                />
                <b></b>
                線上
              </label>
              <label>
                <input
                  v-model="param_put.place"
                  type="radio"
                  name="type"
                  value="offline"
                />
                <b></b>
                實體
              </label>
            </div>
          </div>
        </div>

        <template v-if="param_put.place === 'offline'">
          <div class="col-lg-12">
            <label class="textType"><span class="sTitle">地址</span></label>
            <div class="laminate">
              <label class="textType col-lg-12">
                <span class="sTitle">繁中</span>
                <input
                  type="text"
                  v-model="param_put.address_CN"
                  placeholder="必填"
                />
              </label>
              <label class="textType col-lg-12">
                <span class="sTitle">Location</span>
                <input
                  type="text"
                  v-model="param_put.address_ENG"
                  placeholder="English"
              /></label>
            </div>
          </div>
        </template>
        <div v-else-if="param_put.place === 'online'" class="col-lg-6">
          <span class="sTitle">超連結</span>
          <label class="textType col-lg-12">
            <input type="text" v-model="param_put.link" placeholder="必填" />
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
        @click="openPreview(14)"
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
        form="calendarAdd"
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
        :to="{ name: 'CalendarList' }"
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
