<script setup>
import { ref, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import FileUploadBoxSmall from "@/components/upload/FileUploadBoxSmall.vue";

import { useInvestorCallStore } from "@/stores/FnPage/InvestorCall";
import { useGeneralStore } from "@/stores/General.js";
import { useFileStore } from "@/stores/File";
import { usePreview } from "@/stores/Preview";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { Base64 } from "@/assets/Javascript/index.js";
import dayjs from "dayjs";
import quarterOfYear from "dayjs/plugin/quarterOfYear";

const router = useRouter();

const store_investorCall = useInvestorCallStore();
const { param_post } = storeToRefs(store_investorCall);
const { intParamPost, postInvestorCall } = store_investorCall;

const store_general = useGeneralStore();
const { generalYearRange } = storeToRefs(store_general);
const {
  quarterTrans,
  dateFormat,
  dateTrans,
  leaveSettingPage,
  onInvalidSubmit,
} = store_general;

const store_file = useFileStore();
const { primaryKey } = storeToRefs(store_file);
const {
  file_sizeErrMsg,
  file_sizeLimit,
  // file_supported,
  // file_typeErrMsg,
  // file_typeMsg,
  intPrimaryKey,
  postFileUpload,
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

onUnmounted(async () => {
  intParamPost();
  intPrimaryKey();
  intURLList();
  await deleteFile();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "InvestorCall");
});

// preset value for empty -------
const curYear = dayjs().year();
dayjs.extend(quarterOfYear);
const curQuarter = dayjs().quarter();
param_post.value.year = curYear;
param_post.value.season = curQuarter;

// -----------------------------------
const schema = Yup.object().shape({
  date: Yup.mixed().test(
    "time_required",
    "此為必填欄位",
    (value) => !!param_post.value.date
  ),
  // title_CN: Yup.string().required("此為必填欄位"),
  // place_CN: Yup.string().required("此為必填欄位"),
});

// file data -------
const file_standard = {
  groupNumber: null,
  title: "",
  fileId: 0,
  fileName: "",
  fileBase64String: "",
  filePath: "",
  // sort: null,
  errMsg: "",
};

// file part -------
const file_box = ref([
  {
    file_CN: {
      groupNumber: 1,
      title: "",
      fileName: "",
      fileBase64String: "",
      filePath: "",
      fileId: 0,
      errMsg: "",
    },
    file_ENG: {
      groupNumber: 1,
      title: "",
      fileName: "",
      fileBase64String: "",
      filePath: "",
      fileId: 0,
      errMsg: "",
    },
  },
]);

const addList = () => {
  file_box.value.push({
    file_CN: { ...file_standard },
    file_ENG: { ...file_standard },
  });
};
const deleteList = (index) => {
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

  url_list.value[lang][index] = await Base64(file);
  target.filePath = url_list.value[lang][index];

  target.fileId = 0;
  target.fileName = file.name;
  target.fileType = file.name.split(".").at(-1);
  target.fileBase64String = await Base64(event.target.files[0]);
  target.errMsg = "";

  // event.target.value = null;
};

const fileDelete = (lang, index) => {
  // const target = file_box.value[index][`file_${lang}`];
  // target.fileName = "";
  // target.fileId = 0;
  // target.fileType = "";
  // target.fileBase64String = "";
  // target.errMsg = "";
  file_box.value[index][`file_${lang}`] = { fileId: 0 };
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
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");
  param_post.value.date = dateTrans(param_post.value.date);

  const { data } = await postInvestorCall();

  if (data.status) {
    if (file_box.value?.length) fileSubmit();
    if (promises.value.length) await Promise.all(promises.value);
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "InvestorCallList" });
  document.querySelector("body").classList.remove("play", "add");
};

async function fileSubmit() {
  for (let i = 0; i < file_box.value.length; i++) {
    const item = file_box.value[i];
    if (!item.file_CN.fileName && !item.file_ENG.fileName) return;

    if (item.file_CN.fileName) {
      const param = {
        ...item.file_CN,
        ...file_CN_upload,
        groupNumber: i + 1,
        // sort: i + 1,
        primaryKey: primaryKey.value,
      };

      promises.value.push(postFileUpload(param));
    }

    if (item.file_ENG.fileName) {
      const param = {
        ...item.file_ENG,
        ...file_ENG_upload,
        groupNumber: i + 1,
        // sort: i + 1,
        primaryKey: primaryKey.value,
      };

      // Object.assign(item.file_ENG, file_ENG_upload);
      promises.value.push(postFileUpload(param));
    }
  }
}

// lightbox -------
const showLightBox = ref(false);
const post_res = ref({});

// preview -------
const store_preview = usePreview();
const { postTemporaryTtorageData, previewId } = storeToRefs(store_preview);
const { postTemporaryTtorage, deleteTemporaryTtorage } = store_preview;
const openPreview = async (i) => {
  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_post.value));

  await deleteFile();

  postTemporaryTtorageData.value.jsonString = JSON.stringify(file_box.value);
  document.querySelector("body").classList.add("play", "save");
  await postTemporaryTtorage();
  localStorage.setItem("previewDataId", JSON.stringify(previewId.value));
  document.querySelector("body").classList.remove("play", "save");
  const url = router.resolve({ name: "PreviewFnPage" }).href;
  window.open(url, "_blank");
};

const deleteFile = async () => {
  if (localStorage.getItem("previewDataId")) {
    document.querySelector("body").classList.add("play", "save");
    const id = JSON.parse(localStorage.getItem("previewDataId"));
    await deleteTemporaryTtorage(id);
    localStorage.removeItem("previewDataId");
    document.querySelector("body").classList.remove("play", "save");
  }
};
</script>

<template>
  <LightBox name="warnLightBox" :lightShow="showLightBox">
    <template #sayTitle>{{ post_res.remark }}</template>
    <template #ssyText>{{ post_res.errorMessage }}</template>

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

  <div class="Card">
    <Form
      class="editBox"
      id="investorCallAdd"
      name="investorCallAdd"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      @keydown.enter.prevent=""
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <div class="col-lg-6">
          <div class="selectBox">
            <span class="sTitle">年份</span>
            <label>
              <select v-model="param_post.year">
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
              <select v-model="param_post.season">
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
                  v-model="param_post.date"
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
                v-model="param_post.title_CN"
                placeholder="標題"
              />
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">Title</span>
              <input
                type="text"
                v-model="param_post.title_ENG"
                placeholder="English"
              />
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">超連結</span>
              <input
                type="text"
                v-model="param_post.investorTitleLink"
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
                v-model="param_post.place_CN"
                placeholder="地點"
            /></label>
            <label class="textType col-lg-12">
              <span class="sTitle">Location</span>
              <input
                type="text"
                v-model="param_post.place_ENG"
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
                v-model="param_post.linkTitle_CN"
                placeholder="標題"
              />
            </label>

            <label class="textType col-lg-6">
              <span class="sTitle">超連結</span>
              <input
                type="text"
                v-model="param_post.link_CN"
                placeholder="Link"
              />
            </label>

            <label class="textType col-lg-6">
              <span class="sTitle">English</span>
              <input
                type="text"
                v-model="param_post.linkTitle_ENG"
                placeholder="Title"
              />
            </label>

            <label class="textType col-lg-6">
              <span class="sTitle">Link</span>
              <input
                type="text"
                v-model="param_post.link_ENG"
                placeholder="Link"
              />
            </label>
          </div>
        </div>

        <p class="rowLine"></p>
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
                      />
                    </label>

                    <FileUploadBoxSmall
                      class="maxW-50p"
                      :dataStore="item.file_CN"
                      :errorStatus="!!item.file_CN.errMsg"
                      :fileSizeLimit="file_sizeLimit"
                      :fileTypeMsg="file_typeMsg"
                      @fileUpload="(event) => fileUpload(event, 'CN', index)"
                      @fileDelete="fileDelete('CN', index)"
                    />
                  </div>

                  <p class="errorMessage" v-show="item.file_CN.errMsg">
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
                      />
                    </label>

                    <FileUploadBoxSmall
                      class="maxW-50p"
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
      </div>
    </Form>

    <div class="btnBox editBtn">
      <a href="javascript:;" class="btn yellow" @click="openPreview(13)">
        <SvgImg name="search"></SvgImg> 預覽</a
      >
      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="investorCallAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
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
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
