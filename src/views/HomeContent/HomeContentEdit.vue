<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";

import { useHomeContentStore } from "@/stores/FnPage/HomeContent";
import { useGeneralStore } from "@/stores/General.js";
import { useReviewData } from "@/stores/Review";
import { Base64 } from "@/assets/Javascript/index.js";
import { useFileStore } from "@/stores/File";
import { useReVersionStore } from "@/stores/ReVersion";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import SvgImg from "@/components/Svg.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import ReviewBox from "../../components/review/ReviewBox.vue";

const currentBackStageId = ref(null);

const store_homeContent = useHomeContentStore();
const { data_get, param_put } = storeToRefs(store_homeContent);
const { getHomeContent, putHomeContent } = store_homeContent;

const store_general = useGeneralStore();
const { forceUpdate, showConfirmLightBox } = storeToRefs(store_general);
const { file_dataStandard, numberOnly, onInvalidSubmit, edit_actionBtnName } =
  store_general;

const store_file = useFileStore();
const { primaryKey } = storeToRefs(store_file);
const {
  // img_supported,
  // img_typeErrMsg,
  // img_typeMsg,
  img_sizeErrMsg,
  img_sizeLimit,
  intPrimaryKey,
  postFileDelete,
  postFileUpload,
} = store_file;

const img_supported = [
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "JPG",
  "JPEG",
  "PNG",
  "WEBP",
  "GIF",
];
const img_typeMsg = ".jpg, .jpeg, .png, .webp, .gif";
const img_typeErrMsg = "圖片格式只接受.jpg, .jpeg, .png, .webp .gif";

const show_previewLightbox = ref(false);
onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  window.scroll({ top: 0 });
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await getHomeContent();
  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  if (!data_get.value?.info) return;

  Object.keys(data_get.value.info).forEach((item) => {
    if (!data_get.value.info[item]) return;
    param_put.value[item] = data_get.value.info[item];
  });

  fileTrans("chairmansWordFile");
  fileTrans("honorAndAffirmationFile");
  fileTrans("sustainabilityReportFile");
  currentBackStageId.value = param_put.value?.homeContentBackStageId;
}

function fileTrans(target) {
  // file pre trans -------
  if (data_get.value.info[target]?.fileName) {
    file_box.value[target] = Object.assign(
      file_box.value[target],
      data_get.value.info[target]
    );

    file_box.value[target].fileType = file_box.value[target]?.fileName
      .split(".")
      .at(-1);
  }

  delete param_put.value[target];
}

onUnmounted(() => {
  intParamPostReview();
  intPrimaryKey();
});

// -------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      areaOneTitleOne_CN: Yup.string().required("請輸入標題"),
      areaOneTitleOne_ENG: Yup.string().required("請輸入標題"),
      areaOneTitleTwo_CN: Yup.string().required("請輸入標題"),
      areaOneTitleTwo_ENG: Yup.string().required("請輸入標題"),
      areaOneSubTitle_CN: Yup.string().required("請輸入標題"),
      areaOneSubTitle_ENG: Yup.string().required("請輸入標題"),

      areaTwoTitleOne_CN: Yup.string().required("請輸入標題"),
      areaTwoTitleOne_ENG: Yup.string().required("請輸入標題"),
      areaTwoSubTitle_CN: Yup.string().required("請輸入標題"),
      areaTwoSubTitle_ENG: Yup.string().required("請輸入標題"),

      titleOne_CN: Yup.string().required("請輸入標題"),
      titleOne_ENG: Yup.string().required("請輸入標題"),
      valueOne: Yup.string().required("請輸入數字"),

      titleTwo_CN: Yup.string().required("請輸入標題"),
      titleTwo_ENG: Yup.string().required("請輸入標題"),
      valueTwo: Yup.string().required("請輸入數字"),

      titleThree_CN: Yup.string().required("請輸入標題"),
      titleThree_ENG: Yup.string().required("請輸入標題"),
      valueThree: Yup.string().required("請輸入數字"),

      sustainabilityReport_CN: Yup.string().required("請輸入標題"),
      chairmansWord_CN: Yup.string().required("請輸入標題"),
      honorAndAffirmation_CN: Yup.string().required("請輸入標題"),

      visionOne_CN: Yup.string().required("請輸入主標題"),
      visionOne_ENG: Yup.string().required("請輸入主標題"),
      visionTwo_CN: Yup.string().required("請輸入主標題"),
      visionTwo_ENG: Yup.string().required("請輸入主標題"),
      visionThree_CN: Yup.string().required("請輸入主標題"),
      visionThree_ENG: Yup.string().required("請輸入主標題"),

      sustainabilityReportFile: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
      chairmansWordFile: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
      honorAndAffirmationFile: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
    });
  }
});

// img upload -------
const file_box = ref({
  sustainabilityReportFile: { ...file_dataStandard },
  chairmansWordFile: { ...file_dataStandard },
  honorAndAffirmationFile: { ...file_dataStandard },
});

const imgUpload = async (event, key) => {
  const file = event?.target?.files?.[0];
  if (file?.size > img_sizeLimit) return imgDelete(key);
  if (!img_supported.includes(file?.name.split(".").at(-1))) imgDelete(key);

  const previewUrl = await Base64(file);
  file_box.value[key].filePath = previewUrl;
  file_box.value[key].fileName = file.name;
  file_box.value[key].fileId = 0;
  file_box.value[key].fileType = file.name.split(".").at(-1);
  file_box.value[key].fileBase64String = await Base64(event.target.files[0]);

  event.target.value = null;
};

const imgDelete = (key) => {
  file_box.value[key] = { fileId: 0 };
};

// submit -------
const upload_standard = {
  sustainabilityReportFile: {
    primaryKey: null,
    pathNumber: 80,
    tableName: "HomeContentsBackStage",
    uploadType: "SustainabilityReport",
    isSingle: true,
  },
  chairmansWordFile: {
    primaryKey: null,
    pathNumber: 78,
    tableName: "HomeContentsBackStage",
    uploadType: "ChairmansWord",
    isSingle: true,
  },
  honorAndAffirmationFile: {
    primaryKey: null,
    pathNumber: 79,
    tableName: "HomeContentsBackStage",
    uploadType: "HonorAndAffirmation",
    isSingle: true,
  },
};

const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "save");

  if (reviewState.value) await postReviewHomeContent();
  else {
    const { data } = await putHomeContent();

    if (data.status) {
      fileSubmit();
      if (promises.value.length) await Promise.all(promises.value);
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

function fileSubmit() {
  fileCheck("sustainabilityReportFile");
  fileCheck("chairmansWordFile");
  fileCheck("honorAndAffirmationFile");
}

function fileCheck(key) {
  const item = file_box.value[key];

  if (item.fileId !== 0) return;
  if (item.fileName) {
    const param = {
      ...item,
      ...upload_standard[key],
      primaryKey: primaryKey.value,
    };

    promises.value.push(postFileUpload(param));
  } else {
    const param = {
      ...upload_standard[key],
      fileId: [data_get.value.info[key].fileId],
      primaryKey: primaryKey.value,
    };

    promises.value.push(postFileDelete(param));
  }
}

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));

const store_review = useReviewData();
const { postReviewHomeContent, intParamPostReview } = store_review;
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
const { reHomeContent } = store_reVersion;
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
  localStorage.removeItem("previewFileData");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_put.value));
  localStorage.setItem("previewFileData", JSON.stringify(file_box.value));
};

const closeEvent = () => {
  show_previewLightbox.value = false;
  sessionStorage.removeItem("fromReviewSet");
};
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reHomeContent"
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
            :to="{ name: 'PreviewHome' }"
            target="_blank"
            @click="openPreview(3)"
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
      id="homeContentEdit"
      name="homeContentEdit"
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
          :frontHasData="!!param_put.homeContentId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">主標題</span></label>

          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.areaOneTitleOne_CN }"
            >
              <span class="sTitle">主標題 1*</span>
              <Field
                type="text"
                name="areaOneTitleOne_CN"
                v-model="param_put.areaOneTitleOne_CN"
                placeholder="主標題 1"
                maxlength="50"
              />
              <p v-show="errors.areaOneTitleOne_CN" class="errorMessage">
                {{ errors.areaOneTitleOne_CN }}
              </p>
            </label>
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.areaOneTitleOne_ENG }"
            >
              <span class="sTitle">Main Title 1*</span>
              <Field
                type="text"
                name="areaOneTitleOne_ENG"
                v-model="param_put.areaOneTitleOne_ENG"
                placeholder="Main Title 1"
                maxlength="300"
              />
              <p v-show="errors.areaOneTitleOne_ENG" class="errorMessage">
                {{ errors.areaOneTitleOne_ENG }}
              </p>
            </label>

            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.areaOneTitleTwo_CN }"
            >
              <span class="sTitle">主標題 2*</span>
              <Field
                type="text"
                name="areaOneTitleTwo_CN"
                v-model="param_put.areaOneTitleTwo_CN"
                placeholder="主標題 2"
                maxlength="50"
              />
              <p v-show="errors.areaOneTitleTwo_CN" class="errorMessage">
                {{ errors.areaOneTitleTwo_CN }}
              </p>
            </label>

            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.areaOneTitleTwo_ENG }"
            >
              <span class="sTitle">Main Title 2*</span>
              <Field
                type="text"
                name="areaOneTitleTwo_ENG"
                v-model="param_put.areaOneTitleTwo_ENG"
                placeholder="Main Title 2"
                maxlength="300"
              />
              <p v-show="errors.areaOneTitleTwo_ENG" class="errorMessage">
                {{ errors.areaOneTitleTwo_ENG }}
              </p>
            </label>

            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.areaOneSubTitle_CN }"
            >
              <span class="sTitle">副標題*</span>
              <Field
                type="text"
                name="areaOneSubTitle_CN"
                v-model="param_put.areaOneSubTitle_CN"
                placeholder="副標題"
                maxlength="150"
              />
              <p v-show="errors.areaOneSubTitle_CN" class="errorMessage">
                {{ errors.areaOneSubTitle_CN }}
              </p>
            </label>

            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.areaOneSubTitle_ENG }"
            >
              <span class="sTitle">Subtitle*</span>
              <Field
                type="text"
                name="areaOneSubTitle_ENG"
                v-model="param_put.areaOneSubTitle_ENG"
                placeholder="Subtitle"
                maxlength="300"
              />
              <p v-show="errors.areaOneSubTitle_ENG" class="errorMessage">
                {{ errors.areaOneSubTitle_ENG }}
              </p>
            </label>
          </div>
        </div>
        <p class="rowLine" />

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">區塊 1</span></label>
          <div class="laminate">
            <label
              class="textType col-lg-6"
              :class="{ errorType: errors.titleOne_CN }"
            >
              <span class="sTitle">標題*</span>
              <Field
                type="text"
                name="titleOne_CN"
                v-model="param_put.titleOne_CN"
                placeholder="必填"
                @keypress="numberOnly($event)"
              />
              <p v-show="errors.titleOne_CN" class="errorMessage">
                {{ errors.titleOne_CN }}
              </p>
            </label>
            <label
              class="textType col-lg-6"
              :class="{ errorType: errors.titleOne_ENG }"
            >
              <span class="sTitle">Title</span>
              <Field
                type="text"
                name="titleOne_ENG"
                v-model="param_put.titleOne_ENG"
                placeholder="Title"
                @keypress="numberOnly($event)"
              />
              <p v-show="errors.titleOne_ENG" class="errorMessage">
                {{ errors.titleOne_ENG }}
              </p>
            </label>

            <label
              class="textType col-lg-4"
              :class="{ errorType: errors.valueOne }"
            >
              <span class="sTitle">數字*</span>
              <Field
                type="text"
                name="valueOne"
                v-model="param_put.valueOne"
                placeholder="必填"
                @keypress="numberOnly($event)"
              />
              <p v-show="errors.valueOne" class="errorMessage">
                {{ errors.valueOne }}
              </p>
            </label>

            <label
              class="textType col-lg-4"
              :class="{ errorType: errors.unitOne_CN }"
            >
              <span class="sTitle">單位</span>
              <Field
                type="text"
                name="unitOne_CN"
                v-model="param_put.unitOne_CN"
                placeholder="單位"
              />
              <p v-show="errors.unitOne_CN" class="errorMessage">
                {{ errors.unitOne_CN }}
              </p>
            </label>
            <label
              class="textType col-lg-4"
              :class="{ errorType: errors.unitOne_ENG }"
            >
              <span class="sTitle">Unit</span>
              <Field
                type="text"
                name="unitOne_ENG"
                v-model="param_put.unitOne_ENG"
                placeholder="Unit"
              />
              <p v-show="errors.unitOne_ENG" class="errorMessage">
                {{ errors.unitOne_ENG }}
              </p>
            </label>
          </div>
        </div>
        <p class="rowLine"></p>

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">區塊 2</span></label>
          <div class="laminate">
            <label
              class="textType col-lg-6"
              :class="{ errorType: errors.titleThree_CN }"
            >
              <span class="sTitle">標題*</span>
              <Field
                type="text"
                name="titleThree_CN"
                v-model="param_put.titleThree_CN"
                placeholder="必填"
                @keypress="numberOnly($event)"
              />
              <p v-show="errors.titleThree_CN" class="errorMessage">
                {{ errors.titleThree_CN }}
              </p>
            </label>
            <label
              class="textType col-lg-6"
              :class="{ errorType: errors.titleThree_ENG }"
            >
              <span class="sTitle">Title</span>
              <Field
                type="text"
                name="titleThree_ENG"
                v-model="param_put.titleThree_ENG"
                placeholder="Title"
                @keypress="numberOnly($event)"
              />
              <p v-show="errors.titleThree_ENG" class="errorMessage">
                {{ errors.titleThree_ENG }}
              </p>
            </label>

            <label
              class="textType col-lg-4"
              :class="{ errorType: errors.valueThree }"
            >
              <span class="sTitle">數字*</span>
              <Field
                type="text"
                name="valueThree"
                v-model="param_put.valueThree"
                placeholder="必填"
                @keypress="numberOnly($event)"
              />
              <p v-show="errors.valueThree" class="errorMessage">
                {{ errors.valueThree }}
              </p>
            </label>

            <label
              class="textType col-lg-4"
              :class="{ errorType: errors.unitThree_CN }"
            >
              <span class="sTitle">單位</span>
              <Field
                type="text"
                name="unitThree_CN"
                v-model="param_put.unitThree_CN"
                placeholder="單位"
              />
              <p v-show="errors.unitThree_CN" class="errorMessage">
                {{ errors.unitThree_CN }}
              </p>
            </label>
            <label
              class="textType col-lg-4"
              :class="{ errorType: errors.unitThree_ENG }"
            >
              <span class="sTitle">Unit</span>
              <Field
                type="text"
                name="unitThree_ENG"
                v-model="param_put.unitThree_ENG"
                placeholder="Unit"
              />
              <p v-show="errors.unitThree_ENG" class="errorMessage">
                {{ errors.unitThree_ENG }}
              </p>
            </label>
          </div>
        </div>
        <p class="rowLine"></p>

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">區塊 3</span></label>
          <div class="laminate">
            <label
              class="textType col-lg-6"
              :class="{ errorType: errors.titleTwo_CN }"
            >
              <span class="sTitle">標題*</span>
              <Field
                type="text"
                name="titleTwo_CN"
                v-model="param_put.titleTwo_CN"
                placeholder="必填"
                @keypress="numberOnly($event)"
              />
              <p v-show="errors.titleTwo_CN" class="errorMessage">
                {{ errors.titleTwo_CN }}
              </p>
            </label>
            <label
              class="textType col-lg-6"
              :class="{ errorType: errors.titleTwo_ENG }"
            >
              <span class="sTitle">Title</span>
              <Field
                type="text"
                name="titleTwo_ENG"
                v-model="param_put.titleTwo_ENG"
                placeholder="Title"
                @keypress="numberOnly($event)"
              />
              <p v-show="errors.titleTwo_ENG" class="errorMessage">
                {{ errors.titleTwo_ENG }}
              </p>
            </label>

            <label
              class="textType col-lg-4"
              :class="{ errorType: errors.valueTwo }"
            >
              <span class="sTitle">數字*</span>
              <Field
                type="text"
                name="valueTwo"
                v-model="param_put.valueTwo"
                placeholder="必填"
                @keypress="numberOnly($event)"
              />
              <p v-show="errors.valueTwo" class="errorMessage">
                {{ errors.valueTwo }}
              </p>
            </label>

            <label
              class="textType col-lg-4"
              :class="{ errorType: errors.unitTwo_CN }"
            >
              <span class="sTitle">單位</span>
              <Field
                type="text"
                name="unitTwo_CN"
                v-model="param_put.unitTwo_CN"
                placeholder="單位"
              />
              <p v-show="errors.unitTwo_CN" class="errorMessage">
                {{ errors.unitTwo_CN }}
              </p>
            </label>
            <label
              class="textType col-lg-4"
              :class="{ errorType: errors.unitTwo_ENG }"
            >
              <span class="sTitle">Unit</span>
              <Field
                type="text"
                name="unitTwo_ENG"
                v-model="param_put.unitTwo_ENG"
                placeholder="Unit"
              />
              <p v-show="errors.unitTwo_ENG" class="errorMessage">
                {{ errors.unitTwo_ENG }}
              </p>
            </label>
          </div>
        </div>
        <p class="rowLine"></p>

        <div class="col-lg-6">
          <span class="sTitle">資料更新年份</span>
          <label
            class="textType col-lg-12"
            :class="{ errorType: errors.netProfitBeforeTax }"
          >
            <Field
              type="text"
              name="netProfitBeforeTax"
              v-model="param_put.year"
              placeholder="資料更新年份"
              @keypress="numberOnly($event)"
            />
            <p v-show="errors.netProfitBeforeTax" class="errorMessage">
              {{ errors.netProfitBeforeTax }}
            </p>
          </label>
        </div>
        <p class="rowLine"></p>

        <div class="col-lg-12">
          <label class="textType">
            <span class="sTitle">經營理念標題</span>
          </label>

          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.areaTwoTitleOne_CN }"
            >
              <span class="sTitle">主標題*</span>
              <Field
                type="text"
                name="areaTwoTitleOne_CN"
                v-model="param_put.areaTwoTitleOne_CN"
                placeholder="主標題"
                maxlength="50"
              />
              <p v-show="errors.areaTwoTitleOne_CN" class="errorMessage">
                {{ errors.areaTwoTitleOne_CN }}
              </p>
            </label>
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.areaTwoTitleOne_ENG }"
            >
              <span class="sTitle">Main Title*</span>
              <Field
                type="text"
                name="areaTwoTitleOne_ENG"
                v-model="param_put.areaTwoTitleOne_ENG"
                placeholder="Main Title"
                maxlength="300"
              />
              <p v-show="errors.areaTwoTitleOne_ENG" class="errorMessage">
                {{ errors.areaTwoTitleOne_ENG }}
              </p>
            </label>

            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.areaTwoSubTitle_CN }"
            >
              <span class="sTitle">副標題*</span>
              <Field
                type="text"
                name="areaTwoSubTitle_CN"
                v-model="param_put.areaTwoSubTitle_CN"
                placeholder="副標題"
                maxlength="150"
              />
              <p v-show="errors.areaTwoSubTitle_CN" class="errorMessage">
                {{ errors.areaTwoSubTitle_CN }}
              </p>
            </label>

            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.areaTwoSubTitle_ENG }"
            >
              <span class="sTitle">Subtitle*</span>
              <Field
                type="text"
                name="areaTwoSubTitle_ENG"
                v-model="param_put.areaTwoSubTitle_ENG"
                placeholder="Subtitle"
                maxlength="300"
              />
              <p v-show="errors.areaTwoSubTitle_ENG" class="errorMessage">
                {{ errors.areaTwoSubTitle_ENG }}
              </p>
            </label>
          </div>
        </div>
        <p class="rowLine" />

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">經營理念 1</span></label>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.visionOne_CN }"
            >
              <span class="sTitle">主標題*</span>
              <Field
                type="text"
                name="visionOne_CN"
                v-model="param_put.visionOne_CN"
                placeholder="主標題"
              />
              <p v-show="errors.visionOne_CN" class="errorMessage">
                {{ errors.visionOne_CN }}
              </p>
            </label>
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.visionOne_ENG }"
            >
              <span class="sTitle">Main Title*</span>
              <Field
                type="text"
                name="visionOne_ENG"
                v-model="param_put.visionOne_ENG"
                placeholder="Main Title"
              />
              <p v-show="errors.visionOne_ENG" class="errorMessage">
                {{ errors.visionOne_ENG }}
              </p>
            </label>

            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.sustainabilityReport_CN }"
            >
              <span class="sTitle">描述*</span>
              <Field
                type="text"
                name="sustainabilityReport_CN"
                v-model="param_put.sustainabilityReport_CN"
                placeholder="描述"
              />
              <p v-show="errors.sustainabilityReport_CN" class="errorMessage">
                {{ errors.sustainabilityReport_CN }}
              </p>
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">Description</span>
              <input
                type="text"
                v-model="param_put.sustainabilityReport_ENG"
                placeholder="Description"
              />
            </label>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="imgUpBox">
            <span class="sTitle">上傳圖片</span>
            <label class="imgUp">
              <div
                :class="{
                  error: errors.sustainabilityReportFile,
                  show_img_preview: file_box.sustainabilityReportFile?.filePath,
                }"
              >
                <Field
                  type="file"
                  name="sustainabilityReportFile"
                  @change="imgUpload($event, 'sustainabilityReportFile')"
                  accept=".jpg,.jpeg,.png,.gif"
                />
                <p v-if="!file_box.sustainabilityReportFile?.filePath">
                  <span>選取圖片上傳</span>
                  <span>點擊瀏覽您的檔案</span>
                </p>
                <img
                  v-else
                  :src="file_box.sustainabilityReportFile.filePath"
                  alt="upload preview"
                />
              </div>
              <p
                v-if="file_box.sustainabilityReportFile?.filePath"
                class="remind"
              >
                {{ file_box.sustainabilityReportFile.fileName }}
              </p>
              <b v-else class="remind">
                建議尺寸 : 1902 x 300，檔案大小限制
                {{ img_sizeLimit / 1024 / 1024 }}Mb，限 {{ img_typeMsg }}
              </b>
            </label>
            <p class="errorMessage" v-if="errors.sustainabilityReportFile">
              {{ errors.sustainabilityReportFile }}
            </p>
            <div
              v-show="file_box.sustainabilityReportFile?.filePath"
              class="btnBox"
            >
              <a
                href="javascript:;"
                class="btn redLight"
                @click="imgDelete('sustainabilityReportFile')"
              >
                <SvgImg name="del"></SvgImg>刪除
              </a>
            </div>
          </div>
        </div>

        <p class="rowLine"></p>
        <div class="col-lg-12">
          <span class="sTitle">經營理念 2</span>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.visionTwo_CN }"
            >
              <span class="sTitle">主標題*</span>
              <Field
                type="text"
                name="visionTwo_CN"
                v-model="param_put.visionTwo_CN"
                placeholder="主標題"
              />
              <p v-show="errors.visionTwo_CN" class="errorMessage">
                {{ errors.visionTwo_CN }}
              </p>
            </label>
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.visionTwo_ENG }"
            >
              <span class="sTitle">Main Title*</span>
              <Field
                type="text"
                name="visionTwo_ENG"
                v-model="param_put.visionTwo_ENG"
                placeholder="Main Title"
              />
              <p v-show="errors.visionTwo_ENG" class="errorMessage">
                {{ errors.visionTwo_ENG }}
              </p>
            </label>
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.chairmansWord_CN }"
            >
              <span class="sTitle">描述*</span>
              <Field
                type="text"
                name="chairmansWord_CN"
                v-model="param_put.chairmansWord_CN"
                placeholder="描述"
              />
              <p v-show="errors.chairmansWord_CN" class="errorMessage">
                {{ errors.chairmansWord_CN }}
              </p>
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">Description</span>
              <input
                type="text"
                v-model="param_put.chairmansWord_ENG"
                placeholder="Description"
            /></label>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="imgUpBox">
            <span class="sTitle">上傳圖片</span>
            <label class="imgUp">
              <div
                :class="{
                  error: errors.chairmansWordFile,
                  show_img_preview: file_box.chairmansWordFile?.filePath,
                }"
              >
                <Field
                  type="file"
                  name="chairmansWordFile"
                  @change="imgUpload($event, 'chairmansWordFile')"
                  accept=".jpg,.jpeg,.png,.gif"
                />

                <p v-if="!file_box.chairmansWordFile?.filePath">
                  <span>選取圖片上傳</span>
                  <span>點擊瀏覽您的檔案</span>
                </p>
                <img
                  v-else
                  :src="file_box.chairmansWordFile.filePath"
                  alt="upload preview"
                />
              </div>
              <p v-if="file_box.chairmansWordFile?.filePath" class="remind">
                {{ file_box.chairmansWordFile.fileName }}
              </p>
              <b v-else class="remind">
                建議尺寸 : 1902 x 300，檔案大小限制
                {{ img_sizeLimit / 1024 / 1024 }}Mb，限 {{ img_typeMsg }}
              </b>
            </label>
            <p class="errorMessage" v-if="errors.chairmansWordFile">
              {{ errors.chairmansWordFile }}
            </p>
            <div v-show="file_box.chairmansWordFile?.filePath" class="btnBox">
              <a
                href="javascript:;"
                class="btn redLight"
                @click="imgDelete('chairmansWordFile')"
              >
                <SvgImg name="del"></SvgImg>刪除
              </a>
            </div>
          </div>
        </div>

        <p class="rowLine"></p>
        <div class="col-lg-12">
          <span class="sTitle">經營理念 3</span>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.visionThree_CN }"
            >
              <span class="sTitle">主標題*</span>
              <Field
                type="text"
                name="visionThree_CN"
                v-model="param_put.visionThree_CN"
                placeholder="主標題"
              />
              <p v-show="errors.visionThree_CN" class="errorMessage">
                {{ errors.visionThree_CN }}
              </p>
            </label>
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.visionThree_ENG }"
            >
              <span class="sTitle">Main Title*</span>
              <Field
                type="text"
                name="visionThree_ENG"
                v-model="param_put.visionThree_ENG"
                placeholder="Main Title"
              />
              <p v-show="errors.visionThree_ENG" class="errorMessage">
                {{ errors.visionThree_ENG }}
              </p>
            </label>

            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.honorAndAffirmation_CN }"
            >
              <span class="sTitle">描述*</span>
              <Field
                type="text"
                name="honorAndAffirmation_CN"
                v-model="param_put.honorAndAffirmation_CN"
                placeholder="描述"
              />
              <p v-show="errors.honorAndAffirmation_CN" class="errorMessage">
                {{ errors.honorAndAffirmation_CN }}
              </p>
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">Description</span>
              <input
                type="text"
                v-model="param_put.honorAndAffirmation_ENG"
                placeholder="Description"
            /></label>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="imgUpBox">
            <span class="sTitle">上傳圖片</span>
            <label class="imgUp">
              <div
                :class="{
                  error: errors.honorAndAffirmationFile,
                  show_img_preview: file_box.honorAndAffirmationFile?.filePath,
                }"
              >
                <Field
                  type="file"
                  name="honorAndAffirmationFile"
                  @change="imgUpload($event, 'honorAndAffirmationFile')"
                  accept=".jpg,.jpeg,.png,.gif"
                />

                <p v-if="!file_box.honorAndAffirmationFile?.filePath">
                  <span>選取圖片上傳</span>
                  <span>點擊瀏覽您的檔案</span>
                </p>
                <img
                  v-else
                  :src="file_box.honorAndAffirmationFile.filePath"
                  alt="upload preview"
                />
              </div>
              <p
                v-if="file_box.honorAndAffirmationFile?.filePath"
                class="remind"
              >
                {{ file_box.honorAndAffirmationFile.fileName }}
              </p>
              <b v-else class="remind">
                建議尺寸 : 1902 x 300，檔案大小限制
                {{ img_sizeLimit / 1024 / 1024 }}Mb，限 {{ img_typeMsg }}
              </b>
            </label>
            <p class="errorMessage" v-if="errors.honorAndAffirmationFile">
              {{ errors.honorAndAffirmationFile }}
            </p>
            <div
              v-show="file_box.honorAndAffirmationFile?.filePath"
              class="btnBox"
            >
              <a
                href="javascript:;"
                class="btn redLight"
                @click="imgDelete('honorAndAffirmationFile')"
              >
                <SvgImg name="del"></SvgImg>刪除
              </a>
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
        title="恢復成線上版"
        class="btn blueLight"
        @click="showConfirmLightBox = true"
      >
        <SvgImg name="return"></SvgImg>恢復成線上版
      </button>

      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewHome' }"
        target="_blank"
        @click="openPreview(3)"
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
        form="homeContentEdit"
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
