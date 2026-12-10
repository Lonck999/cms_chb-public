<script setup>
import { onMounted, onUnmounted, ref, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, useRoute, onBeforeRouteLeave } from "vue-router";

import { useMonthlyIncome } from "@/stores/FnPage/MonthlyIncome.js";
import { useGeneralStore } from "@/stores/general.js";
import { useReviewData } from "@/stores/Review";
import { useReVersionStore } from "@/stores/ReVersion";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import SvgImg from "@/components/Svg.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";
import LightBox from "@/components/LightBox.vue";

import { thousandTrans } from "@/assets/Javascript";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const store_general = useGeneralStore();
const { generalYearRange, showConfirmLightBox } = storeToRefs(store_general);
const {
  numberOnly,
  leaveSettingPage,
  onInvalidSubmit,
  blurThousandTrans,
  edit_actionBtnName,
} = store_general;

const store_monthlyIncome = useMonthlyIncome();
const { param_get, param_put, data_get } = storeToRefs(store_monthlyIncome);
const { getMonthlyIncome, putMonthlyIncome, intParamGet } = store_monthlyIncome;

const router = useRouter();
const route = useRoute();
const currentBackStageId = Number(route.params.id);

const show_previewLightbox = ref(false);
onMounted(async () => {
  param_get.value.MonthlyOperatingIncomeStatementBackStageId =
    currentBackStageId;

  document.querySelector("body").classList.add("play", "add");
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await getMonthlyIncome();
  dataTrans();

  document.querySelector("body").classList.remove("play", "add");
});

function dataTrans() {
  Object.assign(param_put.value, data_get.value.info);

  param_put.value.operatingIncome_show = numberToThousand(
    param_put.value.operatingIncome
  );
  param_put.value.netProfitBeforeTax_show = numberToThousand(
    param_put.value.netProfitBeforeTax
  );
  param_put.value.epsBeforeTax_show = numberToThousand(
    param_put.value.epsBeforeTax
  );
  param_put.value.accumulationOperatingIncome_show = numberToThousand(
    param_put.value.accumulationOperatingIncome
  );
  param_put.value.accumulationNetProfitBeforeTax_show = numberToThousand(
    param_put.value.accumulationNetProfitBeforeTax
  );
  param_put.value.accumulationEPSBeforeTax_show = numberToThousand(
    param_put.value.accumulationEPSBeforeTax
  );

  function numberToThousand(targetValue) {
    if (!targetValue) return "";

    const numberTrans = Math.round(Number(targetValue) * 100) / 100;
    const numberSplit = numberTrans.toString().split(".");
    let result;

    if (numberSplit.length > 1) {
      const left = numberSplit[0];
      const right = numberSplit[1];

      result = `${thousandTrans(left)}.${right}`;
    } else {
      result = thousandTrans(numberSplit);
    }

    return result;
  }
}

onUnmounted(() => {
  intParamGet();
  intParamPostReview();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "MonthlyIncome");
});

// submit -------
const schema = computed(() => {
  if (isReview && param_put.value?.reviewStatus === "Reviewing") {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      operatingIncome: Yup.mixed().test(
        "require",
        "此為必填欄位",
        (value) => !!value
      ),
      netProfitBeforeTax: Yup.mixed().test(
        "require",
        "此為必填欄位",
        (value) => !!value
      ),
      epsBeforeTax: Yup.mixed().test(
        "require",
        "此為必填欄位",
        (value) => !!value
      ),
      accumulationOperatingIncome: Yup.mixed().test(
        "require",
        "此為必填欄位",
        (value) => !!value
      ),
      accumulationNetProfitBeforeTax: Yup.mixed().test(
        "require",
        "此為必填欄位",
        (value) => !!value
      ),
      accumulationEPSBeforeTax: Yup.mixed().test(
        "require",
        "此為必填欄位",
        (value) => !!value
      ),
    });
  }
});

const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "save");

  if (reviewState.value) await postReviewMonthlyIncome();
  else {
    const { data } = await putMonthlyIncome();

    if (!data.status) {
      put_errorMessage.value = data.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    }
  }

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "MonthlyIncomeList" });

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
const { postReviewMonthlyIncome, intParamPostReview } = store_review;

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
const { reMonthlyIncome } = store_reVersion;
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
    :Fn_confirm="reMonthlyIncome"
    :Fn_param1="currentBackStageId"
    nextRouteName="MonthlyIncomeList"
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
            @click="openPreview(12)"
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
      id="monthlyIncomeEdit"
      name="monthlyIncomeEdit"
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
          :frontHasData="!!param_put.monthlyOperatingIncomeStatementId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-6">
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
          <div class="selectBox">
            <span class="sTitle">月份</span>
            <label>
              <select v-model="param_put.month">
                <template v-for="item in 12" :key="item">
                  <option :value="item">{{ item }} 月</option>
                </template>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div>

        <div class="col-lg-4">
          <span class="sTitle">合併營業收益(千元)*</span>
          <label
            class="textType col-lg-12"
            :class="{ errorType: errors.operatingIncome }"
          >
            <Field
              v-model="param_put.operatingIncome_show"
              type="text"
              name="operatingIncome"
              placeholder="必填"
              maxlength="15"
              @focus="
                !!param_put.operatingIncome
                  ? (param_put.operatingIncome_show = Number(
                      param_put.operatingIncome
                    ))
                  : null
              "
              @blur="
                blurThousandTrans(
                  $event.target.value,
                  'operatingIncome',
                  param_put
                )
              "
              @keypress="numberOnly($event)"
            />
            <p v-show="errors.operatingIncome" class="errorMessage">
              {{ errors.operatingIncome }}
            </p>
          </label>
        </div>

        <div class="col-lg-4">
          <span class="sTitle">合併稅前淨利(千元)*</span>
          <label
            class="textType col-lg-12"
            :class="{ errorType: errors.netProfitBeforeTax }"
          >
            <Field
              v-model="param_put.netProfitBeforeTax_show"
              type="text"
              name="netProfitBeforeTax"
              placeholder="必填"
              maxlength="15"
              @focus="
                !!param_put.netProfitBeforeTax
                  ? (param_put.netProfitBeforeTax_show = Number(
                      param_put.netProfitBeforeTax
                    ))
                  : null
              "
              @blur="
                blurThousandTrans(
                  $event.target.value,
                  'netProfitBeforeTax',
                  param_put
                )
              "
              @keypress="numberOnly($event)"
            />
            <p v-show="errors.netProfitBeforeTax" class="errorMessage">
              {{ errors.netProfitBeforeTax }}
            </p>
          </label>
        </div>
        <div class="col-lg-4">
          <span class="sTitle">合併稅前每股盈餘(元)*</span>
          <label
            class="textType col-lg-12"
            :class="{ errorType: errors.epsBeforeTax }"
          >
            <Field
              v-model="param_put.epsBeforeTax_show"
              type="text"
              name="epsBeforeTax"
              placeholder="必填"
              maxlength="15"
              @focus="
                !!param_put.epsBeforeTax
                  ? (param_put.epsBeforeTax_show = Number(
                      param_put.epsBeforeTax
                    ))
                  : null
              "
              @blur="
                blurThousandTrans(
                  $event.target.value,
                  'epsBeforeTax',
                  param_put
                )
              "
              @keypress="numberOnly($event)"
            />
            <p v-show="errors.epsBeforeTax" class="errorMessage">
              {{ errors.epsBeforeTax }}
            </p>
          </label>
        </div>

        <p class="rowLine"></p>

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">累計</span></label>
          <div class="laminate flex1">
            <label
              class="textType"
              :class="{ errorType: errors.accumulationOperatingIncome }"
            >
              <span class="sTitle">合併營業收益(千元)*</span>
              <Field
                v-model="param_put.accumulationOperatingIncome_show"
                type="text"
                name="accumulationOperatingIncome"
                placeholder="必填"
                maxlength="15"
                @focus="
                  !!param_put.accumulationOperatingIncome
                    ? (param_put.accumulationOperatingIncome_show = Number(
                        param_put.accumulationOperatingIncome
                      ))
                    : null
                "
                @blur="
                  blurThousandTrans(
                    $event.target.value,
                    'accumulationOperatingIncome',
                    param_put
                  )
                "
                @keypress="numberOnly($event)"
              />
              <p
                v-show="errors.accumulationOperatingIncome"
                class="errorMessage"
              >
                {{ errors.accumulationOperatingIncome }}
              </p>
            </label>

            <label
              class="textType"
              :class="{ errorType: errors.accumulationNetProfitBeforeTax }"
            >
              <span class="sTitle">合併稅前淨利(千元)*</span>
              <Field
                v-model="param_put.accumulationNetProfitBeforeTax_show"
                type="text"
                name="accumulationNetProfitBeforeTax"
                placeholder="必填"
                maxlength="15"
                @focus="
                  !!param_put.accumulationNetProfitBeforeTax
                    ? (param_put.accumulationNetProfitBeforeTax_show = Number(
                        param_put.accumulationNetProfitBeforeTax
                      ))
                    : null
                "
                @blur="
                  blurThousandTrans(
                    $event.target.value,
                    'accumulationNetProfitBeforeTax',
                    param_put
                  )
                "
                @keypress="numberOnly($event)"
              />
              <p
                v-show="errors.accumulationNetProfitBeforeTax"
                class="errorMessage"
              >
                {{ errors.accumulationNetProfitBeforeTax }}
              </p>
            </label>
            <label
              class="textType"
              :class="{ errorType: errors.accumulationEPSBeforeTax }"
            >
              <span class="sTitle">合併稅前每股盈餘(元)*</span>
              <Field
                v-model="param_put.accumulationEPSBeforeTax_show"
                type="text"
                name="accumulationEPSBeforeTax"
                placeholder="必填"
                maxlength="15"
                @focus="
                  !!param_put.accumulationEPSBeforeTax
                    ? (param_put.accumulationEPSBeforeTax_show = Number(
                        param_put.accumulationEPSBeforeTax
                      ))
                    : null
                "
                @blur="
                  blurThousandTrans(
                    $event.target.value,
                    'accumulationEPSBeforeTax',
                    param_put
                  )
                "
                @keypress="numberOnly($event)"
              />
              <p v-show="errors.accumulationEPSBeforeTax" class="errorMessage">
                {{ errors.accumulationEPSBeforeTax }}
              </p>
            </label>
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
      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewFnPage' }"
        target="_blank"
        @click="openPreview(12)"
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
        form="monthlyIncomeEdit"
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
        :to="{ name: 'MonthlyIncomeList' }"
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
