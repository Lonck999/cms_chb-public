<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useInvestorCallStore } from "@/stores/FnPage/InvestorCall";
import { useGeneralStore } from "@/stores/General.js";
import { useReviewData } from "@/stores/Review";
import { useFileStore } from "@/stores/File";
import { useReVersionStore } from "@/stores/ReVersion";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import SvgImg from "@/components/Svg.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import FileUploadBoxSmall from "@/components/upload/FileUploadBoxSmall.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { Base64 } from "@/assets/Javascript/index.js";

const router = useRouter();
const route = useRoute();

const store_general = useGeneralStore();
const { generalYearRange, showConfirmLightBox } = storeToRefs(store_general);
const {
  quarterTrans,
  dateFormat,
  dateTrans,
  leaveSettingPage,
  onInvalidSubmit,
  edit_actionBtnName,
} = store_general;

const store_file = useFileStore();
const { primaryKey } = storeToRefs(store_file);
const {
  // file_supported,
  // file_typeErrMsg,
  // file_typeMsg,
  file_sizeErrMsg,
  file_sizeLimit,
  intPrimaryKey,
  postFileDelete,
  postFileUpload,
  putFileUpdate,
} = store_file;

const file_supported = [
  "jpg",
  "jpeg",
  "png",
  "pdf",
  "doc",
  "docx",
  "txt",
  "mp3",
  "JPG",
  "JPEG",
  "PNG",
  "PDF",
  "DOC",
  "DOCX",
  "TXT",
  "MP3",
];
const file_typeMsg = ".jpg, .jpeg, .png, .pdf, .doc, .docx, .txt, .mp3";
const file_typeErrMsg =
  "檔案格式只接受.jpg, .jpeg, .png, .pdf, .doc, .docx, .txt, .mp3";

const store_investorCall = useInvestorCallStore();
const { param_get, data_get, param_put } = storeToRefs(store_investorCall);
const { getInvestorCall, putInvestorCall, intParamGet } = store_investorCall;

const currentBackStageId = Number(route.params.id);

const show_previewLightbox = ref(false);
onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  param_get.value.InvestorCallBackStageId = currentBackStageId;
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await Promise.all([getInvestorCall()]);
  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  param_put.value = JSON.parse(JSON.stringify(data_get.value.info));
  fileTrans();
}

function fileTrans() {
  // 尚未考慮中間會有空號的情況，需要在傳回去前就整理好不跳號
  if (param_put.value.file_CN?.length) {
    param_put.value.file_CN.forEach((item) => {
      fileBoxCheck(item);
      file_box.value[item.groupNumber - 1].file_CN = {
        ...file_standard,
        ...item,
        fileType: item.fileName.split(".").at(-1),
      };
    });
  }

  if (param_put.value.file_ENG?.length) {
    param_put.value.file_ENG.forEach((item) => {
      fileBoxCheck(item);
      file_box.value[item.groupNumber - 1].file_ENG = {
        ...file_standard,
        ...item,
        fileType: item.fileName.split(".").at(-1),
      };
    });
  }

  function fileBoxCheck(item) {
    if (!file_box.value[item.groupNumber - 1]) {
      addList();
      fileBoxCheck(item);
    } else return;
  }

  delete param_put.value.file_CN;
  delete param_put.value.file_ENG;
}

onUnmounted(() => {
  intParamGet();
  intParamPostReview();
  intPrimaryKey();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
  intURLList();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "InvestorCall");
});

// -----------------------------------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      date: Yup.mixed().test(
        "time_required",
        "此為必填欄位",
        (value) => !!param_put.value.date
      ),
    });
  }
});

// file upload -------
const file_standard = {
  groupNumber: null,
  title: "",
  fileId: 0,
  fileName: "",
  fileBase64String: "",
  errMsg: "",
  textChange: false,
  imgChange: false,
};

const file_box = ref([]);
const file_deleteBox = ref({
  file_CN: [],
  file_ENG: [],
});
const addList = () => {
  file_box.value.push({
    file_CN: { ...file_standard },
    file_ENG: { ...file_standard },
  });
};

const deleteList = (index) => {
  // push to delete box -------
  if (!!file_box.value[index].file_CN.fileId) {
    file_deleteBox.value.file_CN.push(file_box.value[index].file_CN.fileId);
  }

  if (!!file_box.value[index].file_ENG.fileId) {
    file_deleteBox.value.file_ENG.push(file_box.value[index].file_ENG.fileId);
  }

  file_box.value.splice(index, 1);
};

// create object url trick -------
const url_list = ref({
  CN: [],
  ENG: [],
});
const intURLList = () => {
  url_list.value.CN.forEach((item) => window.URL.revokeObjectURL(item));
  url_list.value.ENG.forEach((item) => window.URL.revokeObjectURL(item));
};

// file upload -------
const fileUpload = async (event, lang, index) => {
  const target = file_box.value[index][`file_${lang}`];
  const file = event?.target?.files?.[0];

  if (!file) return fileDelete(lang, index);
  if (file?.size > file_sizeLimit) {
    target.fileName = "";
    target.fileId = 0;
    target.fileType = "";
    target.filePath = "";
    target.fileBase64String = "";
    target.errMsg = file_sizeErrMsg;
    return;
  }
  if (!file_supported.includes(file?.name.split(".").at(-1))) {
    target.fileName = "";
    target.fileId = 0;
    target.fileType = "";
    target.filePath = "";
    target.fileBase64String = "";
    target.errMsg = file_typeErrMsg;
    return;
  }

  fileDelete(lang, index); // will check id in fileDelete

  url_list.value[lang][index] = await Base64(file);
  target.filePath = url_list.value[lang][index];

  target.fileName = file.name;
  target.fileId = 0;
  target.fileType = file.name.split(".").at(-1);
  target.fileBase64String = await Base64(event.target.files[0]);
  target.imgChange = true;
  target.errMsg = "";

  // event.target.value = null;
};

const fileDelete = (lang, index) => {
  const target = file_box.value[index][`file_${lang}`];
  if (!!target.fileId) file_deleteBox.value[`file_${lang}`].push(target.fileId);

  target.fileName = "";
  target.fileId = 0;
  target.fileType = "";
  target.filePath = "";
  target.fileBase64String = "";
  target.errMsg = "";
};

// submit -------
const file_CN_upload = {
  primaryKey: null,
  pathNumber: 88,
  tableName: "InvestorCallsBackStage",
  uploadType: "Chinese",
  isSingle: false,
};

const file_ENG_upload = {
  primaryKey: null,
  pathNumber: 89,
  tableName: "InvestorCallsBackStage",
  uploadType: "English",
  isSingle: false,
};

const promises = ref([]);
const promises_delete = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "save");

  if (reviewState.value) await postReviewInvestorCall();
  else {
    param_put.value.date = dateTrans(param_put.value.date);

    const { data } = await putInvestorCall();

    if (data.status) {
      if (file_box.value?.length) fileCheck();
      if (promises_delete.value.length)
        await Promise.all(promises_delete.value);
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
    : router.push({ name: "InvestorCallList" });
  document.querySelector("body").classList.remove("play", "save");
};

async function fileCheck() {
  file_box.value.forEach((item, index) => {
    if (!item.file_CN.fileName && !item.file_ENG.fileName) return;

    if (item.file_CN.fileName) {
      const param = {
        ...item.file_CN,
        ...file_CN_upload,
        groupNumber: index + 1,
        primaryKey: primaryKey.value,
      };
      if (item.file_CN.imgChange) {
        promises.value.push(postFileUpload(param));
      } else if (
        item.file_CN.textChange ||
        item.file_CN.groupNumber !== index
      ) {
        promises.value.push(putFileUpdate(param));
      }
    }

    if (item.file_ENG.fileName) {
      const param = {
        ...item.file_ENG,
        ...file_ENG_upload,
        groupNumber: index + 1,
        primaryKey: primaryKey.value,
      };

      if (item.file_ENG.imgChange) {
        // full postUpload ---
        promises.value.push(postFileUpload(param));
      } else if (
        item.file_ENG.textChange ||
        item.file_ENG.groupNumber !== index
      ) {
        promises.value.push(putFileUpdate(param));
      }
    }
  });

  if (file_deleteBox.value.file_CN?.length) {
    const param = {
      ...file_CN_upload,
      fileId: file_deleteBox.value.file_CN,
      primaryKey: primaryKey.value,
    };
    promises_delete.value.push(postFileDelete(param));
  }

  if (file_deleteBox.value.file_ENG?.length) {
    const param = {
      ...file_ENG_upload,
      fileId: file_deleteBox.value.file_ENG,
      primaryKey: primaryKey.value,
    };
    promises_delete.value.push(postFileDelete(param));
  }
}

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

const store_review = useReviewData();
const { postReviewInvestorCall, intParamPostReview } = store_review;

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
const { reInvestorCall } = store_reVersion;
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
    :Fn_confirm="reInvestorCall"
    :Fn_param1="currentBackStageId"
    nextRouteName="InvestorCallList"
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
            @click="openPreview(13)"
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
      id="investorCallEdit"
      name="investorCallEdit"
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
          :frontHasData="!!param_put.investorCallId"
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
            <span class="sTitle">季度</span>
            <label>
              <select v-model="param_put.season">
                <option v-for="season in 4" :key="season" :value="season">
                  {{ quarterTrans(season) }}
                </option>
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
                  placeholder="必填"
                />
              </Field>
            </div>
            <p v-show="errors.date" class="errorMessage">
              {{ errors.date }}
            </p>
          </div>
        </div>

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">標題</span></label>
          <div class="laminate">
            <label class="textType col-lg-12">
              <span class="sTitle">繁中</span>
              <input
                type="text"
                v-model="param_put.title_CN"
                placeholder="標題"
              />
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">Title</span>
              <input
                type="text"
                v-model="param_put.title_ENG"
                placeholder="English"
              />
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">超連結</span>
              <input
                type="text"
                v-model="param_put.investorTitleLink"
                placeholder="Link"
            /></label>
          </div>
        </div>
        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">地點</span></label>
          <div class="laminate">
            <label class="textType col-lg-12">
              <span class="sTitle">繁中</span>
              <input
                type="text"
                v-model="param_put.place_CN"
                placeholder="地點"
            /></label>
            <label class="textType col-lg-12">
              <span class="sTitle">Location</span>
              <input
                type="text"
                v-model="param_put.place_ENG"
                placeholder="English"
            /></label>
          </div>
        </div>

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">影音連結</span></label>
          <div class="laminate">
            <label class="textType col-lg-6">
              <span class="sTitle">繁中</span>
              <input
                type="text"
                v-model="param_put.linkTitle_CN"
                placeholder="標題"
              />
            </label>

            <label class="textType col-lg-6">
              <span class="sTitle">超連結</span>
              <input
                type="text"
                v-model="param_put.link_CN"
                placeholder="Link"
              />
            </label>

            <label class="textType col-lg-6">
              <span class="sTitle">English</span>
              <input
                type="text"
                v-model="param_put.linkTitle_ENG"
                placeholder="Title"
              />
            </label>

            <label class="textType col-lg-6">
              <span class="sTitle">Link</span>
              <input
                type="text"
                v-model="param_put.link_ENG"
                placeholder="Link"
              />
            </label>
          </div>
        </div>

        <p class="rowLine" />
        <div class="col-lg-12">
          <span class="sTitle">簡報資料</span>
          <b class="remindOut">
            檔案大小限制
            {{ file_sizeLimit / 1024 / 1024 }}Mb，限 {{ file_typeMsg }}
          </b>

          <div class="fileArray">
            <template v-for="(item, index) in file_box" :key="item">
              <div class="list">
                <div class="laminateBox">
                  <div class="laminate">
                    <label class="textType col-lg-6">
                      <span class="sTitle">中文標題</span>
                      <input
                        type="text"
                        v-model="item.file_CN.title"
                        name="tagCN"
                        placeholder="標題"
                        @change="item.file_CN.textChange = true"
                      />
                    </label>

                    <FileUploadBoxSmall
                      class="file_box"
                      :dataStore="item.file_CN"
                      :errorStatus="!!item.file_CN.errMsg"
                      :fileSizeLimit="file_sizeLimit"
                      :fileTypeMsg="file_typeMsg"
                      @fileUpload="(event) => fileUpload(event, 'CN', index)"
                      @fileDelete="fileDelete('CN', index)"
                    />
                  </div>

                  <p class="errorMessage nowrap" v-show="item.file_CN.errMsg">
                    {{ item.file_CN.errMsg }}
                  </p>
                </div>

                <div class="laminateBox">
                  <div class="laminate">
                    <label class="textType col-lg-6">
                      <span class="sTitle">Title</span>
                      <input
                        type="text"
                        v-model="item.file_ENG.title"
                        name="tagCN"
                        placeholder="English"
                        @change="item.file_ENG.textChange = true"
                      />
                    </label>

                    <FileUploadBoxSmall
                      class="file_box"
                      :dataStore="item.file_ENG"
                      :errorStatus="!!item.file_ENG.errMsg"
                      :fileSizeLimit="file_sizeLimit"
                      :fileTypeMsg="file_typeMsg"
                      @fileUpload="(event) => fileUpload(event, 'ENG', index)"
                      @fileDelete="fileDelete('ENG', index)"
                    />
                  </div>

                  <p class="errorMessage nowrap" v-show="item.file_ENG.errMsg">
                    {{ item.file_ENG.errMsg }}
                  </p>
                </div>

                <div class="btnBox" @click="deleteList(index)">
                  <router-link to="" class="btn grayLight">
                    <SvgImg name="del"></SvgImg>
                  </router-link>
                </div>
              </div>
            </template>

            <div class="addList" @click="addList()">
              <a href="javascript:;">新增</a>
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
      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewFnPage' }"
        target="_blank"
        @click="openPreview(13)"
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
        form="investorCallEdit"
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
        :to="{ name: 'InvestorCallList' }"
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
<style lang="scss" scoped>
.file_box {
  max-width: calc(50% - 0.5rem);
}
</style>
