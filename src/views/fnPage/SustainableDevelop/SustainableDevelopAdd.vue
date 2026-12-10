<script setup>
import { ref, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useSustainableDevelop } from "@/stores/FnPage/SustainableDevelop";
import { useGeneralStore } from "@/stores/General.js";
import { useFileStore } from "@/stores/File";

import SvgImg from "@/components/Svg.vue";
import CKEditor from "@/components/editor/CKEditor.vue";
import LightBox from "@/components/LightBox.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import dayjs from "dayjs";

const store_general = useGeneralStore();
const { generalYearRange } = storeToRefs(store_general);
const { dateFormat, dateTrans, leaveSettingPage, onInvalidSubmit } =
  store_general;

const store_file = useFileStore();
const { file_box } = storeToRefs(store_file);
const {
  file_sizeLimit,
  file_supported,
  file_typeErrMsg,
  file_sizeErrMsg,
  fileUpload,
  fileDelete,
  file_typeMsg,
  intPrimaryKey,
  intFileBox,
  Fn_fileCheck,
} = store_file;

const store_sustainableDevelop = useSustainableDevelop();
const { param_post } = storeToRefs(store_sustainableDevelop);
const { postSustainableDevelop, intParamPost, upload_standard } =
  store_sustainableDevelop;

const router = useRouter();

onUnmounted(() => {
  intParamPost();
  intPrimaryKey();
  intFileBox();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "SustainableDevelop");
});

// preset value for empty -------
const curYear = dayjs().year();
param_post.value.year = curYear;

// -----------------------------------
const schema = Yup.object().shape({
  date: Yup.mixed().test(
    "time_required",
    "此為必填欄位",
    (value) => param_post.value.date
  ),
  title_CN: Yup.string().required("請輸入標題"),
  file_CN: Yup.mixed()
    .test("fileType", file_typeErrMsg, (value) => {
      if (value) return file_supported.includes(value.name.split(".").at(-1));
      else return true;
    })
    .test("fileSize", file_sizeErrMsg, (value) => {
      if (value) return value.size <= file_sizeLimit;
      else return true;
    }),
  file_ENG: Yup.mixed()
    .test("fileType", file_typeErrMsg, (value) => {
      if (value) return file_supported.includes(value.name.split(".").at(-1));
      else return true;
    })
    .test("fileSize", file_sizeErrMsg, (value) => {
      if (value) return value.size <= file_sizeLimit;
      else return true;
    }),
});

// submit -------
const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");
  param_post.value.date = dateTrans(param_post.value.date);
  const { data } = await postSustainableDevelop();

  if (data.status) {
    fileSubmit();
    if (promises.value.length) await Promise.all(promises.value);
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "SustainableDevelopList" });
  document.querySelector("body").classList.remove("play", "add");
};

function fileSubmit() {
  Fn_fileCheck(
    "add",
    file_box.value.CN.file,
    upload_standard.CN.file,
    promises.value
  );

  Fn_fileCheck(
    "add",
    file_box.value.ENG.file,
    upload_standard.ENG.file,
    promises.value
  );
}

// lightbox -------
const showLightBox = ref(false);
const post_res = ref({});

// ckeditor -------
const pageTab_ckeditor = ref("TChinese");
const editorTrans = (dataSrc, dataStore, target) => {
  if (typeof dataSrc !== "string") return;
  dataStore[target] = dataSrc;
};

// preview -------
const openPreview = (i) => {
  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.removeItem("previewLanguage");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_post.value));
  localStorage.setItem(
    "previewLanguage",
    pageTab_ckeditor.value === "TChinese"
      ? JSON.stringify("CN")
      : JSON.stringify("ENG")
  );
};
</script>

<template>
  <LightBox name="warnLightBox" :lightShow="showLightBox">
    <template #sayTitle>{{ post_res?.remark }}</template>
    <template #ssyText>{{ post_res?.errorMessage }}</template>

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
      id="sustainableDevelopAdd"
      name="sustainableDevelopAdd"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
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
                  v-model="param_post.date"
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
                v-model="param_post.title_CN"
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
                v-model="param_post.title_ENG"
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
              :modelValue="param_post.content_CN"
              @update:modelValue="
                (newValue) => editorTrans(newValue, param_post, 'content_CN')
              "
            />
          </div>

          <div v-show="pageTab_ckeditor === 'English'">
            <CKEditor
              :modelValue="param_post.content_ENG"
              @update:modelValue="
                (newValue) => editorTrans(newValue, param_post, 'content_ENG')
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
        type="submit"
        title="新增"
        class="btn green save"
        form="sustainableDevelopAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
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
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
