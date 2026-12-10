<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useKeyVisualData } from "@/stores/KeyVisual";
import { useReviewData } from "@/stores/Review";
import { useGeneralStore } from "@/stores/General.js";
import { useFileStore } from "@/stores/File";
import { useReVersionStore } from "@/stores/ReVersion";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import SvgImg from "@/components/Svg.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import LightBox from "@/components/LightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();
const route = useRoute();

const store_common = useCommonData();
const { dropdown_keyVisualCategory } = storeToRefs(store_common);
const { getDropdownKeyVisualCategory } = store_common;

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit, edit_actionBtnName } = store_general;

const store_file = useFileStore();
const {
  file_dataStandard,
  img_sizeErrMsg,
  img_sizeLimit,
  // img_supported,
  // img_typeErrMsg,
  // img_typeMsg,
  intPrimaryKey,
  Fn_upload,
  Fn_fileCheck,
} = store_file;

const img_supported = [
  "jpg",
  "jpeg",
  "png",
  "webp",
  "JPG",
  "JPEG",
  "PNG",
  "WEBP",
];
const img_typeMsg = ".jpg, .jpeg, .png, .webp";
const img_typeErrMsg = "圖片格式只接受.jpg, .jpeg, .png, .webp";

const store = useKeyVisualData();
const { param_get, data_get, param_put } = storeToRefs(store);
const { getBanner, putBanner, intParamGet, upload_standard } = store;

const currentBackStageId = Number(route.params.id);
const files = ["file_PC", "file_Mobile"];

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  param_get.value.KeyVisualBackStageId = currentBackStageId;

  await Promise.all([getDropdownKeyVisualCategory(), getBanner()]);
  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  if (!data_get.value?.info) return;
  Object.keys(data_get.value.info).forEach((item) => {
    if (files.includes(item)) return fileTrans(item);
    param_put.value[item] = data_get.value.info[item];
  });

  function fileTrans(key) {
    const source = data_get.value.info[key];
    if (!source?.fileName) return;

    const type = key.split("_").at(1);
    const file_store = file_box.value[type];

    Object.keys(file_store).forEach((item) => {
      if (source[item]) file_store[item] = source[item];
    });

    file_store.fileType = file_store.fileName.split(".").at(-1);
  }
}

onUnmounted(async () => {
  intParamGet();
  intParamPostReview();
  intPrimaryKey();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "Banner");
});

// img upload -------
const file_box = ref({
  PC: { type: "PC", ...file_dataStandard },
  Mobile: { type: "Mobile", ...file_dataStandard },
});
const img_empty = ref("");
const imgUpload = async (event, imgType) => {
  const dataStore = file_box.value[imgType];

  const res = await Fn_upload(event, img_sizeLimit, img_supported, dataStore);
  if (!res) return imgDelete(imgType);

  if (imgType === "PC") img_empty.value = "";
};

const imgDelete = (imgType) => {
  file_box.value[imgType] = { type: imgType, fileId: 0 };
  // if (imgType === "PC") img_empty.value = "PC";
};

// -------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object({
      titleCN: Yup.string().required("請輸入中文標題"),
      img_PC: Yup.mixed()
        .test("fileType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("fileSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
      img_MOB: Yup.mixed()
        .test("fileSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        })
        .test("fileType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        }),
    });
  }
});

// submit -------
const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "save");
  if (reviewState.value) await postReviewVisual();
  else {
    if (!file_box.value.PC?.fileName) {
      img_empty.value = "PC";
      document.querySelector("body").classList.remove("play", "save");
      return;
    }

    const { data } = await putBanner();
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

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "BannerList" });
  document.querySelector("body").classList.remove("play", "save");
};

function fileSubmit() {
  Fn_fileCheck(
    "edit",
    file_box.value.PC,
    upload_standard.PC,
    promises.value,
    data_get.value.info.file_PC?.fileId
  );
  Fn_fileCheck(
    "edit",
    file_box.value.Mobile,
    upload_standard.Mobile,
    promises.value,
    data_get.value.info.file_MOB?.fileId
  );
}

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { postReviewVisual, intParamPostReview } = store_review;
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
const { reBanner } = store_reVersion;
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
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reBanner"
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
    v-if="data_get.status"
    class="Card"
    :class="{
      noEdit:
        param_put.reviewStatus === 'Reviewing' || (isReview && !isSuperManager),
    }"
  >
    <Form
      class="editBox"
      id="KeyVisualForm"
      name="KeyVisualForm"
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
          :frontHasData="!!param_put.keyVisualCategoryId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-6">
          <div class="selectBox">
            <span class="sTitle">分類</span>
            <label>
              <select
                name="keyVisualCategory"
                v-model="param_put.keyVisualCategoryId"
              >
                <template v-for="item in dropdown_keyVisualCategory">
                  <option :value="item.value">{{ item.text_CN }}</option>
                </template>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div>
        <div class="col-lg-12">
          <label class="textType col-lg-12">
            <span class="sTitle">標題</span>
          </label>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.titleCN }"
            >
              <span class="sTitle">繁中*</span>
              <Field
                type="text"
                name="titleCN"
                placeholder="必填"
                v-model="param_put.keyVisualTitle_CN"
              />
              <p class="errorMessage" v-if="errors.titleCN">
                {{ errors.titleCN }}
              </p>
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">English</span>
              <input
                type="text"
                placeholder="English"
                v-model="param_put.keyVisualTitle_ENG"
              />
            </label>
          </div>
        </div>

        <p class="rowLine"></p>
        <template v-for="item in file_box" :key="item.type">
          <div class="col-lg-6">
            <div class="imgUpBox plural">
              <span class="sTitle">
                {{
                  item.type === "PC" ? "上傳圖片(電腦版)*" : "上傳圖片(手機版)*"
                }}
              </span>

              <label class="imgUp">
                <div
                  :class="{
                    error:
                      errors[`img_${item.type}`] || img_empty === item.type,
                    show_img_preview: file_box[item.type]?.filePath,
                  }"
                >
                  <Field
                    type="file"
                    :name="`img_${item.type}`"
                    @change="imgUpload($event, item.type)"
                    accept=".jpg,.jpeg,.png,.webp"
                  />

                  <p v-if="!file_box[item.type]?.filePath">
                    <span>選取圖片上傳</span>
                    <span>點擊瀏覽您的檔案</span>
                  </p>
                  <img
                    v-else
                    :src="file_box[item.type].filePath"
                    alt="upload preview"
                  />
                </div>
                <p v-if="file_box[item.type]?.filePath" class="remind">
                  {{ file_box[item.type].fileName }}
                </p>

                <b v-else class="remind">
                  {{
                    item.type === "PC"
                      ? "建議尺寸 : 900 x 500，"
                      : "建議尺寸 : 980 x 500，"
                  }}

                  檔案大小限制 {{ img_sizeLimit / 1024 / 1024 }}Mb，限
                  {{ img_typeMsg }}
                </b>
              </label>

              <p
                class="errorMessage"
                v-show="errors[`img_${item.type}`] || img_empty === item.type"
              >
                {{
                  errors[`img_${item.type}`]
                    ? errors[`img_${item.type}`]
                    : "請上傳圖片"
                }}
              </p>
              <div v-show="file_box[item.type]?.filePath" class="btnBox">
                <a
                  href="javascript:;"
                  class="btn redLight"
                  @click="imgDelete(item.type)"
                >
                  <SvgImg name="del"></SvgImg>刪除
                </a>
              </div>
            </div>
          </div>
        </template>

        <div class="col-lg-6">
          <label class="textType">
            <span class="sTitle">連結</span>
            <input type="text" v-model="param_put.keyVisualPath" />
          </label>
        </div>
        <div class="col-lg-6">
          <div class="RCBox">
            <span class="sTitle">顯示方式</span>
            <div class="box">
              <label>
                <input
                  type="radio"
                  name="type"
                  value="true"
                  checked
                  v-model="param_put.linkMode"
                />
                <b></b>
                開新視窗
              </label>
              <label>
                <input
                  type="radio"
                  name="type"
                  value="false"
                  v-model="param_put.linkMode"
                />
                <b></b>
                原地跳轉
              </label>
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
        form="KeyVisualForm"
      >
        <SvgImg name="upload"></SvgImg
        >{{
          edit_actionBtnName(
            reviewState,
            param_put.reviewStatus,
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
  <ErrorCard v-else :data="data_get" />
</template>
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
