<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useSustainableDevelop } from "@/stores/FnPage/SustainableDevelop";
import { useGeneralStore } from "@/stores/General.js";
import { useReviewData } from "@/stores/Review";
import { usePreview } from "@/stores/Preview";
import { useFileStore } from "@/stores/File";
import { useReVersionStore } from "@/stores/ReVersion";

import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import CKEditor from "@/components/editor/CKEditor.vue";
import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";
import LightBox from "@/components/LightBox.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import SvgImg from "@/components/Svg.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";

const router = useRouter();
const route = useRoute();

const store_general = useGeneralStore();
const { generalYearRange, showConfirmLightBox } = storeToRefs(store_general);
const {
  dateFormat,
  dateTrans,
  leaveSettingPage,
  onInvalidSubmit,
  edit_actionBtnName,
} = store_general;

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

const store_sustainableDevelop = useSustainableDevelop();
const { param_get, data_get, param_put } = storeToRefs(
  store_sustainableDevelop
);
const {
  getSustainableDevelop,
  putSustainableDevelop,
  intParamGet,
  upload_standard,
} = store_sustainableDevelop;

const currentBackStageId = Number(route.params.id);
const files = ["file_CN", "file_ENG"];

const show_previewLightbox = ref(false);
onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  param_get.value.sustainableDevelopBackStageId = currentBackStageId;
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await Promise.all([getSustainableDevelop()]);
  dataTrans_getPut(data_get.value.info, param_put.value, files);

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamGet();
  intParamPostReview();
  intPrimaryKey();
  intFileBox();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "SustainableDevelop");
});

// -----------------------------------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      date: Yup.mixed().test(
        "time_required",
        "此為必填欄位",
        (value) => param_put.value.date
      ),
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

  if (reviewState.value) await postReviewSustainableDevelop();
  else {
    param_put.value.date = dateTrans(param_put.value.date);

    const { data } = await putSustainableDevelop();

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
    : router.push({ name: "SustainableDevelopList" });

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
const { postReviewSustainableDevelop, intParamPostReview } = store_review;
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
const { reSustainableDevelop } = store_reVersion;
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

// ckeditor -------
const pageTab_ckeditor = ref("TChinese");
const editorTrans = (dataSrc, dataStore, target) => {
  if (typeof dataSrc !== "string") return;
  dataStore[target] = dataSrc;
};

// preview -------
const store_preview = usePreview();
const { data } = storeToRefs(store_preview);
const {} = store_preview;
const openPreview = (i) => {
  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.removeItem("previewFileData");
  localStorage.removeItem("previewLanguage");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_put.value));
  localStorage.setItem("previewFileData", JSON.stringify(file_box.value));
  localStorage.setItem(
    "previewLanguage",
    pageTab_ckeditor.value === "TChinese"
      ? JSON.stringify("CN")
      : JSON.stringify("ENG")
  );
};

const closeEvent = () => {
  show_previewLightbox.value = false;
  sessionStorage.removeItem("fromReviewSet");
};
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reSustainableDevelop"
    :Fn_param1="currentBackStageId"
    nextRouteName="SustainableDevelopList"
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
            :to="{ name: 'Preview' }"
            target="_blank"
            @click="openPreview(1)"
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
      id="sustainableDevelopEdit"
      name="sustainableDevelopEdit"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <CalloutReviewEdit
          class="col-lg-12 statusDisplay"
          :frontHasData="!!param_put.sustainableDevelopId"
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
          <div class="textType" :class="{ errorType: errors.date }">
            <span class="sTitle">日期*</span>
            <div class="timeType">
              <Field type="date" v-slot="{ field }" name="date">
                <Datepicker
                  v-model="param_put.date"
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
          <span class="sTitle"
            >內容編輯器
            <b class="remind"
              >使用原始碼模式請記得切換回預覽模式再進行存檔，以免造成原始碼遺失</b
            >
          </span>
          <div class="tabStyle">
            <!-- <a
              href="javascript:;"
              :class="{ focus: pageTab_ckeditor === 'TChinese' }"
              @click="pageTab_ckeditor = 'TChinese'"
              >中文</a
            >
            <a
              href="javascript:;"
              :class="{ focus: pageTab_ckeditor === 'English' }"
              @click="pageTab_ckeditor = 'English'"
              >English</a
            > -->
            <button
              type="button"
              class="tab"
              :class="{ focus: pageTab_ckeditor === 'TChinese' }"
              @click.prevent="pageTab_ckeditor = 'TChinese'"
            >
              中文
            </button>
            <button
              type="button"
              class="tab"
              :class="{ focus: pageTab_ckeditor === 'English' }"
              @click.prevent="pageTab_ckeditor = 'English'"
            >
              English
            </button>
          </div>

          <div v-show="pageTab_ckeditor === 'TChinese'">
            <CKEditor
              class="TChinese"
              :disabled="reviewState"
              :modelValue="param_put.content_CN"
              @update:modelValue="
                (newValue) => editorTrans(newValue, param_put, 'content_CN')
              "
            />
          </div>

          <div v-show="pageTab_ckeditor === 'English'">
            <CKEditor
              :disabled="reviewState"
              :modelValue="param_put.content_ENG"
              @update:modelValue="
                (newValue) => editorTrans(newValue, param_put, 'content_ENG')
              "
            />
          </div>
        </div>

        <p class="rowLine"></p>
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
        :to="{ name: 'Preview' }"
        target="_blank"
        @click="openPreview(1)"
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
        form="sustainableDevelopEdit"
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
        :to="{ name: 'SustainableDevelopList' }"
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
