<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useCompanyRuleStore } from "@/stores/FnPage/CompanyRule";
import { useReviewData } from "@/stores/Review";
import { useGeneralStore } from "@/stores/General";
import { useFileStore } from "@/stores/File";
import { useReVersionStore } from "@/stores/ReVersion";
import { useCategoryStore } from "@/stores/FnPage/Category";

import { Base64 } from "@/assets/Javascript/index.js";
import SvgImg from "@/components/Svg.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import LightBox from "@/components/LightBox.vue";
import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();
const route = useRoute();

const store_category = useCategoryStore();
const { param_get: param_getCategory, data_get: data_getCategory } =
  storeToRefs(store_category);
const { getCategory, intParamGet: intParamCategory } = store_category;

const store_common = useCommonData();
const { dropdown_companyRule } = storeToRefs(store_common);
const { getDropdownCompanyRule } = store_common;

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit, edit_actionBtnName } = store_general;

const store_file = useFileStore();
const { file_box } = storeToRefs(store_file);
const {
  // fileDelete,
  // fileUpload,
  dataTrans_getPut,
  file_sizeErrMsg,
  file_sizeLimit,
  file_supported,
  file_typeErrMsg,
  file_typeMsg,
  Fn_fileCheck,
  Fn_upload,
  intFileBox,
  intPrimaryKey,
} = store_file;

const store_companyRule = useCompanyRuleStore();
const { param_get, data_get, param_put } = storeToRefs(store_companyRule);
const { getCompanyRule, putCompanyRule, intParamGet, upload_standard } =
  store_companyRule;

const currentBackStageId = Number(route.params.id);
const files = ["file_CN", "file_ENG"];

const show_previewLightbox = ref(false);
onMounted(async () => {
  param_getCategory.value.ParameterType = "CompanyRuleType";
  param_get.value.CompanyRuleBackStageId = currentBackStageId;

  document.querySelector("body").classList.add("play", "load");
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await Promise.all([getCategory(), getCompanyRule()]);
  dataTrans_getPut(data_get.value.info, param_put.value, files);

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamGet();
  intParamPostReview();
  intPrimaryKey();
  intFileBox();
  intParamCategory();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "CompanyRule");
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
      file_CN: Yup.mixed()
        .test("fileType", file_typeErrMsg, (value) => {
          if (value)
            return file_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("fileSize", file_sizeErrMsg, (value) => {
          if (value) return value.size <= file_sizeLimit;
          else return true;
        }),
      file_ENG: Yup.mixed()
        .test("fileType", file_typeErrMsg, (value) => {
          if (value)
            return file_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("fileSize", file_sizeErrMsg, (value) => {
          if (value) return value.size <= file_sizeLimit;
          else return true;
        }),
    });
  }
});

const file_empty = ref({ CN: false, ENG: false });
const fileUpload = async (event, lang) => {
  const file = event?.target?.files?.[0];
  if (file?.size > file_sizeLimit) return fileDelete(lang);
  if (!file_supported.includes(file?.name.split(".").at(-1)))
    return fileDelete(lang);

  if (file) {
    const previewUrl = await Base64(file);

    file_box.value[lang].file.fileId = 0;
    file_box.value[lang].file.fileName = file.name;
    file_box.value[lang].file.filePath = previewUrl;
    file_box.value[lang].file.fileType = file.name.split(".").at(-1);
    file_box.value[lang].file.fileBase64String = await Base64(
      event.target.files[0]
    );

    file_empty.value.CN = false;
    file_empty.value.ENG = false;
  } else fileDelete(lang);

  event.target.value = null;
};

const fileDelete = (lang) => {
  file_box.value[lang].file = { fileId: 0 };
  file_empty.value[lang] = true;
};

// submit -------
const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  if (reviewState.value) await postReviewCompanyRule();
  else {
    if (!file_box.value.CN.file.fileName && !file_box.value.ENG.file.fileName) {
      file_empty.value.CN = true;
      file_empty.value.ENG = true;

      await nextTick();
      onInvalidSubmit();
      document.querySelector("body").classList.remove("play", "save");
      return;
    }

    const { data } = await putCompanyRule();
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
    : router.push({ name: "CompanyRuleList" });

  document.querySelector("body").classList.remove("play", "add");
};

function fileSubmit() {
  Fn_fileCheck(
    "edit",
    file_box.value.CN.file,
    upload_standard.CN.file,
    promises.value,
    data_get.value.info.file_CN?.fileId
  );
  Fn_fileCheck(
    "edit",
    file_box.value.ENG.file,
    upload_standard.ENG.file,
    promises.value,
    data_get.value.info.file_ENG?.fileId
  );
}

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { postReviewCompanyRule, intParamPostReview } = store_review;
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
const { reCompanyRule } = store_reVersion;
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
  localStorage.removeItem("previewDataType");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_put.value));
  localStorage.setItem("previewFileData", JSON.stringify(file_box.value));
  localStorage.setItem(
    "previewDataType",
    JSON.stringify(
      data_getCategory.value.infos.find(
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
    :Fn_confirm="reCompanyRule"
    :Fn_param1="currentBackStageId"
    nextRouteName="CompanyRuleList"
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
            @click="openPreview(9)"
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
      id="companyRuleEdit"
      name="companyRuleEdit"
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
          :frontHasData="!!param_put.companyRuleId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />
        <div class="col-lg-12">
          <div class="selectBox">
            <span class="sTitle">分類</span>
            <label>
              <select v-model="param_put.category">
                <!-- <option
                  v-for="category in dropdown_companyRule"
                  :key="category.value"
                  :value="category.value"
                >
                  {{ category.text_CN }}
                </option> -->

                <option
                  v-for="category in data_getCategory.infos"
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
              <span class="sTitle">Title</span>
              <input
                type="text"
                v-model="param_put.title_ENG"
                placeholder="English"
              />
            </label>
          </div>
        </div>

        <p class="rowLine"></p>
        <template v-for="item in file_box" :key="item.lang">
          <div class="col-lg-6">
            <FileUploadBox
              :fieldName="`file_${item.lang}`"
              :dataStore="item.file"
              :errorStatus="
                !!errors[`file_${item.lang}`] ||
                (file_empty.CN && file_empty.ENG)
              "
              :fileSizeLimit="file_sizeLimit"
              :fileTypeMsg="file_typeMsg"
              @fileUpload="(event) => fileUpload(event, item.lang)"
              @fileDelete="fileDelete(item.lang)"
            >
              <template #boxTitle>
                <p class="sTitle mb-0d75rem">
                  {{ item.lang === "CN" ? "中文版" : "英文版" }}
                </p>
              </template>

              <template #errorMessage>
                <p
                  class="errorMessage"
                  v-show="
                    errors[`file_${item.lang}`] ||
                    (file_empty.CN && file_empty.ENG)
                  "
                >
                  {{
                    errors[`file_${item.lang}`]
                      ? errors[`file_${item.lang}`]
                      : "請上傳檔案"
                  }}
                </p>
              </template>
            </FileUploadBox>
          </div>
        </template>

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
        @click="openPreview(9)"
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
        form="companyRuleEdit"
        :title="
          edit_actionBtnName(
            reviewState,
            param_put.reviewStatus,
            isSuperManager
          )
        "
        class="btn green save"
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
        :to="{ name: 'CompanyRuleList' }"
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
