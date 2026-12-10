<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";

import { useShareStructureStore } from "@/stores/FnPage/shareStructure";
import { useGeneralStore } from "@/stores/General.js";
import { useReVersionStore } from "@/stores/ReVersion";
import { useReviewData } from "@/stores/Review";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";

const currentBackStageId = ref(null);

const router = useRouter();

const store_general = useGeneralStore();
const { forceUpdate, showConfirmLightBox } = storeToRefs(store_general);
const {
  numberOnly,
  dateFormat,
  dateTrans,
  onInvalidSubmit,
  edit_actionBtnName,
} = store_general;

// const store_shareholder = useShareholderStore();
// const { param_post } = storeToRefs(store_shareholder);
// const { postShareholder } = store_shareholder;

const store_shareStructure = useShareStructureStore();
const { data_get, param_put } = storeToRefs(store_shareStructure);
const { getShareStructure, putShareStructure } = store_shareStructure;

const show_previewLightbox = ref(false);

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  window.scroll({ top: 0 });
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await getShareStructure();

  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  param_put.value = JSON.parse(JSON.stringify(data_get.value.info));
  currentBackStageId.value = param_put.value?.shareholderStructureBackStageId;
}

onUnmounted(() => {
  intParamPostReview();
  data_get.value = { status: true };
});

// -----------------------------------
const schema = null;

// 股東結構 -------
const structure_standard = {
  holders: null,
  shareholding: null,
  shareholderStructureName_CN: "",
  shareholderStructureName_ENG: "",
};

const add_structure = () => {
  param_put.value.shareholderStructureContents.push({
    ...structure_standard,
    sort: param_put.value.shareholderStructureContents?.length + 1,
  });
};
const delete_structure = (index) => {
  param_put.value.shareholderStructureContents.splice(index, 1);
};

// 主要股東名單 -------
const shareholder_standard = {
  shareholding: null,
  shareholdingRate: null,
  majorShareholderName_CN: "",
  majorShareholderName_ENG: "",
  remark: "",
};

const add_shareholder = () => {
  param_put.value.majorShareholders.push({
    ...shareholder_standard,
    sort: param_put.value.majorShareholders?.length + 1,
  });
};

const delete_shareholder = (index) => {
  param_put.value.majorShareholders.splice(index, 1);
};

// submit -------
const error_percentage = ref(false);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "save");

  if (reviewState.value) await postReviewShareStructure();
  else {
    if (!percentCheck()) {
      error_percentage.value = true;

      document.querySelector("body").classList.remove("play", "save");
      return;
    }

    param_put.value.structureStandardDate = dateTrans(
      param_put.value.structureStandardDate
    );

    param_put.value.majorStandardDate = dateTrans(
      param_put.value.majorStandardDate
    );

    param_put.value.majorShareholders.forEach((item) => {
      item.shareholding = numberTrans(item.shareholding);
    });

    param_put.value.shareholderStructureContents.forEach((item) => {
      item.shareholding = numberTrans(item.shareholding);
      item.holders = numberTrans(item.holders);
      item.shareholdingRate = numberTrans(item.shareholdingRate);
    });

    const { data } = await putShareStructure();

    if (data.status) {
    } else {
      put_errorMessage.value = data.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    }
  }

  window.scroll({ top: 0 });
  forceUpdate.value++;
  document.querySelector("body").classList.remove("play", "save");
};

function numberTrans(src) {
  if (!src) return 0;

  let targetNum;
  if (typeof src === "number") targetNum = src;
  else targetNum = Number(src);

  return Math.round(targetNum * 100) / 100;
}

function percentCheck() {
  let sum = null;
  param_put.value.majorShareholders.forEach((item) => {
    sum += Number(item.shareholdingRate);
  });
  if (sum > 100) return false;
  else return true;
}

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));

const store_review = useReviewData();
const { postReviewShareStructure, intParamPostReview } = store_review;
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

const reviewState = computed(() => {
  return (
    isReview &&
    param_put.value?.reviewStatus === "Reviewing" &&
    (isSuperManager ||
      userDepartment === data_get.value.info?.departmentCode ||
      !data_get.value.info?.departmentCode)
  );
});

// re version ------
const store_reVersion = useReVersionStore();
const { reShareStructure } = store_reVersion;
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

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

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
    :Fn_confirm="reShareStructure"
    :Fn_param1="currentBackStageId"
    nextRouteName="currentPage"
  >
    <template #title>是否恢復成線上版本?</template>
    <template #text>恢復後，現有資料將無法恢復</template>
  </ConfirmLightBox>

  <LightBox name="warnLightBox" :lightShow="showLightBox" class="pt_5rem">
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
            @click="openPreview(21)"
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
      id="shareStructureEdit"
      name="shareStructureEdit"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <CalloutReviewEdit
          class="col-lg-12 statusDisplay"
          :frontHasData="!!param_put.shareholderStructureId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-4">
          <span class="sTitle">基準日</span>
          <div class="textType" :class="{ errorType: errors.date }">
            <div class="timeType">
              <Field type="date" v-slot="{ field }" name="date">
                <Datepicker
                  v-model="param_put.structureStandardDate"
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
            <p v-show="errors.date" class="errorMessage">
              {{ errors.date }}
            </p>
          </div>
        </div>

        <div class="col-lg-12 ListArray">
          <span class="sTitle pb_0">股東結構</span>
          <div
            v-for="(item, index) in param_put.shareholderStructureContents"
            :key="item"
            class="laminate flexDel"
          >
            <div class="child_box two_child">
              <label class="textType"
                ><span class="sTitle">股東結構</span>
                <input
                  type="text"
                  v-model="item.shareholderStructureName_CN"
                  placeholder="股東結構"
                />
              </label>

              <label class="textType">
                <span class="sTitle">Shareholder Structure</span>
                <input
                  type="text"
                  v-model="item.shareholderStructureName_ENG"
                  placeholder="Shareholder Structure"
                />
              </label>

              <label class="textType">
                <span class="sTitle">人數</span>
                <input
                  type="text"
                  v-model="item.holders"
                  placeholder="人數"
                  @keypress="numberOnly($event)"
                />
              </label>

              <label class="textType">
                <span class="sTitle">持有股數</span>
                <input
                  type="text"
                  v-model="item.shareholding"
                  placeholder="持有股數"
                  @keypress="numberOnly($event)"
                />
              </label>
            </div>

            <div class="btnBox">
              <router-link
                to=""
                @click="delete_structure(index)"
                class="btn grayLight"
              >
                <SvgImg name="del"></SvgImg>
              </router-link>
            </div>
          </div>

          <div
            v-show="param_put.shareholderStructureContents?.length < 10"
            class="addList"
            @click="add_structure()"
          >
            <a href="javascript:;">新增</a>
          </div>
        </div>

        <p class="rowLine" />

        <div class="laminate col-lg-12">
          <div class="col-lg-4 full">
            <span class="sTitle">基準日</span>
            <div class="textType" :class="{ errorType: errors.date }">
              <div class="timeType">
                <Field type="date" v-slot="{ field }" name="date">
                  <Datepicker
                    v-model="param_put.majorStandardDate"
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
              <p v-show="errors.date" class="errorMessage">
                {{ errors.date }}
              </p>
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <span class="sTitle">備註</span>
          <label class="textType">
            <input
              type="text"
              v-model="param_put.majorShareholderRemark"
              placeholder="備註"
            />
          </label>
        </div>
        <div class="col-lg-6">
          <span class="sTitle">Remark</span>
          <label class="textType">
            <input
              type="text"
              v-model="param_put.majorShareholderRemark_ENG"
              placeholder="Remark"
            />
          </label>
        </div>

        <div class="col-lg-12 ListArray">
          <span class="sTitle pb_0">主要股東名單</span>
          <div
            v-for="(item, index) in param_put.majorShareholders"
            :key="item"
            class="laminate flexDel"
          >
            <div class="child_box two_child">
              <label class="textType"
                ><span class="sTitle">股東姓名</span>
                <input
                  type="text"
                  v-model="item.majorShareholderName_CN"
                  placeholder="股東姓名"
                />
              </label>

              <label class="textType">
                <span class="sTitle">Shareholder Name</span>
                <input
                  type="text"
                  v-model="item.majorShareholderName_ENG"
                  placeholder="Shareholder Name"
                />
              </label>

              <label class="textType">
                <span class="sTitle">持有股數</span>
                <input
                  type="text"
                  v-model="item.shareholding"
                  placeholder="持有股數"
                  @keypress="numberOnly($event)"
                />
              </label>

              <label class="textType" :class="{ errorType: error_percentage }">
                <span class="sTitle">持股比例</span>
                <input
                  type="text"
                  v-model="item.shareholdingRate"
                  placeholder="持股比例"
                  @keypress="numberOnly($event)"
                  @change="error_percentage = false"
                />

                <p class="errorMessage" v-show="error_percentage">
                  持股比例超過百分之百
                </p>
              </label>
            </div>

            <div class="btnBox">
              <router-link
                to=""
                @click="delete_shareholder(index)"
                class="btn grayLight"
              >
                <SvgImg name="del"></SvgImg>
              </router-link>
            </div>
          </div>

          <div class="addList" @click="add_shareholder()">
            <a href="javascript:;">新增</a>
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
        @click="openPreview(21)"
      >
        <SvgImg name="search"></SvgImg>預覽
      </router-link>

      <button
        v-if="
          isSuperManager ||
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
        form="shareStructureEdit"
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
    </div>
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped>
// -----
.pb_0 {
  padding-bottom: 0 !important;
}

.laminate {
  // border: 1px solid red;
  gap: 1rem !important;
}

.child_box {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;

  > * {
    width: calc((100% - 2rem) / 3);
  }

  &.two_child {
    > * {
      width: calc((100% - 1rem) / 2);
    }
  }
}

.pt_5rem {
  padding-top: 5rem !important;
}
</style>
