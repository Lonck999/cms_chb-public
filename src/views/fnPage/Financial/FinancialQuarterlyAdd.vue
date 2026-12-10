<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useFinancialQuarterly } from "@/stores/FnPage/FinancialQuarterly";
import { useGeneralStore } from "@/stores/General.js";
import { useFileStore } from "@/stores/File";
import { usePreview } from "@/stores/Preview";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";
import quarterOfYear from "dayjs/plugin/quarterOfYear";

const router = useRouter();

const store_general = useGeneralStore();
const { generalYearRange } = storeToRefs(store_general);
const { quarterTrans, leaveSettingPage, onInvalidSubmit } = store_general;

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
  intURL,
} = store_file;

const store_financialQuarterly = useFinancialQuarterly();
const { param_post } = storeToRefs(store_financialQuarterly);
const { postFinancialQuarterly, intParamPost, upload_standard } =
  store_financialQuarterly;

onUnmounted(async() => {
  intParamPost();
  intPrimaryKey();
  intFileBox();
  intURL();
  await deleteFile();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "FinancialQuarterly");
});

// preset value for empty -------
const curYear = dayjs().year();
dayjs.extend(quarterOfYear);
const curQuarter = dayjs().quarter();
param_post.value.year = curYear;
param_post.value.season = curQuarter;

// -------
const schema = Yup.object().shape({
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

// lightbox -------
const showLightBox = ref(false);
const post_res = ref({});

// submit -------
const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");
  const { data } = await postFinancialQuarterly();

  if (data.status) {
    fileSubmit();
    if (promises.value.length) await Promise.all(promises.value);
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "add");
    return;
  }

  router.push({ name: "FinancialQuarterlyList" });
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

// preview -------
const store_preview = usePreview();
const { postTemporaryTtorageData, previewId } = storeToRefs(store_preview);
const { postTemporaryTtorage, deleteTemporaryTtorage } = store_preview;
const openPreview = async(i) => {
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

const deleteFile = async()=>{
  if (localStorage.getItem("previewDataId")) {
    document.querySelector("body").classList.add("play", "save");
    const id = JSON.parse(localStorage.getItem("previewDataId"));
    await deleteTemporaryTtorage(id);
    localStorage.removeItem("previewDataId")
    document.querySelector("body").classList.remove("play", "save");
  }
}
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
      id="financialQuarterlyAdd"
      name="financialQuarterlyAdd"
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
              </p></label
            >
            <label class="textType col-lg-12">
              <span class="sTitle">Title</span>
              <input
                type="text"
                v-model="param_post.title_ENG"
                placeholder="English"
            /></label>
          </div>
        </div>

        <p class="rowLine" />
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
      <a href="javascript:;" class="btn yellow" @click="openPreview(2)">
        <SvgImg name="search"></SvgImg> 預覽</a
      >
      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="financialQuarterlyAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
      </button>

      <router-link
        :to="{ name: 'FinancialQuarterlyList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped src="@/assets/style/searchBox.scss"></style>
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
