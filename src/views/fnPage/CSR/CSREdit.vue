<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useCSRStore } from "@/stores/FnPage/CSR";
import { useGeneralStore } from "@/stores/General.js";
import { useReviewData } from "@/stores/Review";
import { useFileStore } from "@/stores/File";
import { useReVersionStore } from "@/stores/ReVersion";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import SvgImg from "@/components/Svg.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import LightBox from "@/components/LightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();
const route = useRoute();

const store_common = useCommonData();
const { dropdown_CSR } = storeToRefs(store_common);
const { getDropdownCSR } = store_common;

const store_general = useGeneralStore();
const { generalYearRange, showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit, edit_actionBtnName } = store_general;

const store_file = useFileStore();
const {
  file_dataStandard,
  img_sizeErrMsg,
  img_sizeLimit,
  img_supported,
  img_typeErrMsg,
  img_typeMsg,
  intPrimaryKey,
  Fn_upload,
  Fn_fileCheck,
} = store_file;

const store_CSR = useCSRStore();
const { param_get, data_get, param_put } = storeToRefs(store_CSR);
const { getCSR, putCSR, intParamGet, upload_standard } = store_CSR;

const currentBackStageId = Number(route.params.id);

const show_previewLightbox = ref(false);
onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");

  param_get.value.CSRBackStageId = currentBackStageId;
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await Promise.all([getDropdownCSR(), getCSR()]);
  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

const files = ["file"];
function dataTrans() {
  Object.keys(data_get.value.info).forEach((item) => {
    if (files.includes(item)) return fileTrans(item);
    param_put.value[item] = data_get.value.info[item];
  });

  function fileTrans(key) {
    const source = data_get.value.info[key];
    if (!source?.fileName) return;

    const file_store = file_box.value.img;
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
  leaveSettingPage(to, "CSR");
});

// single upload -------
const file_box = ref({
  img: { ...file_dataStandard },
});
const imgUpload = async (event) => {
  const dataStore = file_box.value.img;
  Fn_upload(event, img_sizeLimit, img_supported, dataStore);
};

const imgDelete = () => {
  file_box.value.img = { fileId: 0 };
};

// -------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      title_CN: Yup.string().required("請輸入標題"),
      img: Yup.mixed()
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

// submit -------
const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  // reviewState.value ? await postReviewCSR() : await putCSR();
  if (reviewState.value) await postReviewCSR();
  else {
    const { data } = await putCSR();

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
    : router.push({ name: "CSRList" });

  document.querySelector("body").classList.remove("play", "add");
};

function fileSubmit() {
  Fn_fileCheck(
    "edit",
    file_box.value.img,
    upload_standard,
    promises.value,
    data_get.value.info.file?.fileId
  );
}

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { postReviewCSR, intParamPostReview } = store_review;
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
const { reCSR } = store_reVersion;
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
  localStorage.removeItem("previewFileData");
  localStorage.removeItem("previewDataType");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_put.value));
  localStorage.setItem("previewFileData", JSON.stringify(file_box.value));
  localStorage.setItem(
    "previewDataType",
    JSON.stringify(
      dropdown_CSR.value.find(
        (item) => item.parameterValue === param_put.value.category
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
    :Fn_confirm="reCSR"
    :Fn_param1="currentBackStageId"
    nextRouteName="CSRList"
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
            @click="openPreview(19)"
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
      id="CSREdit"
      name="CSREdit"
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
          :frontHasData="!!param_put.csrId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-6">
          <div class="selectBox">
            <span class="sTitle">年份</span>
            <label>
              <select v-model="param_put.year">
                <option
                  v-for="year in generalYearRange"
                  :key="year"
                  :value="year"
                >
                  {{ year }}
                </option>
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
                <option :value="null">請選擇</option>
                <option v-for="month in 12" :key="month" :value="month">
                  {{ month }}月
                </option>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="selectBox">
            <span class="sTitle">分類</span>
            <label>
              <select v-model="param_put.category">
                <option
                  v-for="category in dropdown_CSR"
                  :key="category.parameterValue"
                  :value="category.parameterValue"
                >
                  {{ category.parameterName_CN }}
                </option>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div>

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">項目</span></label>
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
              <p class="errorMessage" v-show="errors.title_CN">
                {{ errors.title_CN }}
              </p>
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">English</span>
              <input
                type="text"
                v-model="param_put.title_ENG"
                placeholder="English"
              />
            </label>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="imgUpBox plural">
            <span class="sTitle">上傳圖片</span>
            <label class="imgUp">
              <div
                :class="{
                  error: errors.img,
                  show_img_preview: file_box.img?.filePath,
                }"
              >
                <Field
                  type="file"
                  name="cover_CN"
                  @change="imgUpload($event)"
                  accept=".jpg,.jpeg,.png,.webp"
                />
                <p v-if="!file_box.img?.filePath">
                  <span>選取圖片上傳</span>
                  <span>點擊瀏覽您的檔案</span>
                </p>
                <img v-else :src="file_box.img.filePath" alt="upload preview" />
              </div>
              <p v-if="file_box.img?.filePath" class="remind">
                {{ file_box.img.fileName }}
              </p>
              <b v-else class="remind">
                圖片大小限制
                {{ img_sizeLimit / 1024 / 1024 }}Mb，限 {{ img_typeMsg }}
              </b>
            </label>
            <p class="errorMessage" v-if="errors.img">
              {{ errors.img }}
            </p>
            <div v-show="file_box.img?.filePath" class="btnBox">
              <a href="javascript:;" class="btn redLight" @click="imgDelete()">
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
        :to="{ name: 'PreviewFnPage' }"
        target="_blank"
        @click="openPreview(19)"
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
        form="CSREdit"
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
        :to="{ name: 'CSRList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" scoped src="@/assets/style/searchBox.scss"></style>
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
