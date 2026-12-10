<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useCompanyFormStore } from "@/stores/FnPage/CompanyForm";
import { useReviewData } from "@/stores/Review";
import { useGeneralStore } from "@/stores/General";
import { useFileStore } from "@/stores/File";
import { useReVersionStore } from "@/stores/ReVersion";
import { useCategoryStore } from "@/stores/FnPage/Category";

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
const { dropdown_formDownload } = storeToRefs(store_common);
const { getDropdownFormDownload } = store_common;

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit, edit_actionBtnName } = store_general;

const store_file = useFileStore();
const { file_box } = storeToRefs(store_file);
const {
  file_sizeLimit,
  file_supported,
  file_typeErrMsg,
  file_sizeErrMsg,
  file_typeMsg,
  fileUpload,
  fileDelete,
  intPrimaryKey,
  intFileBox,
  Fn_fileCheck,
  dataTrans_getPut,
} = store_file;

const store_companyForm = useCompanyFormStore();
const { param_get, data_get, param_put } = storeToRefs(store_companyForm);
const { getCompanyForm, putCompanyForm, intParamGet, upload_standard } =
  store_companyForm;

const currentBackStageId = Number(route.params.id);
const files = ["file_CN", "file_ENG"];

const show_previewLightbox = ref(false);
onMounted(async () => {
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;

  param_get.value.CompanyFormBackStageId = currentBackStageId;
  param_getCategory.value.ParameterType = "CompanyFormType";

  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getCategory(), getCompanyForm()]);
  dataTrans_getPut(data_get.value.info, param_put.value, files);

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamGet();
  intParamPostReview();
  intPrimaryKey();
  intFileBox();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "CompanyForm");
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

// submit -------
const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  if (reviewState.value) await postReviewCompanyForm();
  else {
    const { data } = await putCompanyForm();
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
    : router.push({ name: "CompanyFormList" });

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

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { postReviewCompanyForm, intParamPostReview } = store_review;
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
const { reCompanyForm } = store_reVersion;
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
    :Fn_confirm="reCompanyForm"
    :Fn_param1="currentBackStageId"
    nextRouteName="CompanyFormList"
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
            @click="openPreview(15)"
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
    :class="{ noEdit: param_put.reviewStatus === 'Reviewing'|| (isReview && !isSuperManager) }"
  >
    <Form
      class="editBox"
      id="CompanyFormEdit"
      name="CompanyFormEdit"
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
          :frontHasData="!!param_put.companyFormId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-12">
          <div class="selectBox">
            <span class="sTitle">分類</span>
            <label>
              <select v-model="param_put.category">
                <!-- <option
                  v-for="category in dropdown_formDownload"
                  :key="category.value"
                  :value="category.value"
                >
                  {{ category.textOne_CN }}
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
            /></label>
          </div>
        </div>

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">連結</span></label>
          <div class="laminate">
            <label class="textType col-lg-12">
              <span class="sTitle">繁中</span>
              <input
                type="text"
                v-model="param_put.link_CN"
                placeholder="連結"
              />
            </label>

            <label class="textType col-lg-12">
              <span class="sTitle">Link</span>
              <input
                type="text"
                v-model="param_put.link_ENG"
                placeholder="English"
            /></label>
          </div>
        </div>

        <template v-for="item in file_box" :key="item.lang">
          <div class="col-lg-6">
            <FileUploadBox
              :fieldName="`file_${item.lang}`"
              :dataStore="item.file"
              :errorStatus="!!errors[`file_${item.lang}`]"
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
                <p class="errorMessage" v-show="errors[`file_${item.lang}`]">
                  {{ errors[`file_${item.lang}`] }}
                </p>
              </template>
            </FileUploadBox>

            <!-- <div class="imgUpBox plural file">
              <span class="sTitle">
                {{ item.lang === "CN" ? "中文版" : "英文版" }}
              </span>

              <label class="imgUp">
                <div :class="{ error: errors[`file_${item.lang}`] }">
                  <Field
                    type="file"
                    name="file_CN"
                    @change="fileUpload($event, item.lang)"
                    accept=".jpg,.jpeg,.png,.gif,.xlsx,.pdf,.docx,.ppt"
                  />
                  <p>
                    <span>選取檔案上傳</span>
                    <span>點擊瀏覽您的檔案</span>
                  </p>
                </div>
                <b class="remind">
                  檔案大小限制 {{ file_sizeLimit / 1024 / 1024 }}Mb，限
                  {{ file_typeMsg }}
                </b>
              </label>
              <p class="errorMessage" v-show="errors[`file_${item.lang}`]">
                {{ errors[`file_${item.lang}`] }}
              </p>
              <div class="showFileBox" v-show="item.file.fileName">
                <ul>
                  <li :class="item.file.fileType">
                    <a href="javascript:;" class="name">
                      <b>{{ item.file.fileName }}</b>
                    </a>
                    <a
                      href="javascript:;"
                      title="刪除"
                      class="del"
                      @click="fileDelete(item.lang)"
                      ><SvgImg name="del"></SvgImg
                    ></a>
                  </li>
                </ul>
                <div class="btnBox">
                  <router-link
                    to=""
                    title="刪除"
                    @click="fileDelete(item.lang)"
                    class="btn redLight"
                  >
                    <SvgImg name="del"></SvgImg>刪除
                  </router-link>
                </div>
              </div>
            </div> -->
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
        @click="openPreview(15)"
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
        form="CompanyFormEdit"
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
        :to="{ name: 'CompanyFormList' }"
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
