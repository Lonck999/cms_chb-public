<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useCSRStore } from "@/stores/FnPage/CSR";
import { useGeneralStore } from "@/stores/General.js";
import { useFileStore } from "@/stores/File";
import { usePreview } from "@/stores/Preview";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";

const router = useRouter();

const store_common = useCommonData();
const { dropdown_CSR } = storeToRefs(store_common);
const { getDropdownCSR } = store_common;

const store_general = useGeneralStore();
const { generalYearRange } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit } = store_general;

const store_CSR = useCSRStore();
const { param_post } = storeToRefs(store_CSR);
const { postCSR, intParamPost, upload_standard } = store_CSR;

const store_file = useFileStore();
const {
  img_sizeLimit,
  img_supported,
  img_typeErrMsg,
  img_sizeErrMsg,
  img_typeMsg,
  file_dataStandard,
  intPrimaryKey,
  Fn_upload,
  Fn_fileCheck,
} = store_file;

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getDropdownCSR()]);
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamPost();
  intPrimaryKey();
  await deleteFile();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "CSR");
});

// preset value for empty -------
const curYear = dayjs().year();
param_post.value.year = curYear;

// img upload -------
const file_box = ref({
  img: { ...file_dataStandard },
});

// single upload -------
const imgUpload = async (event) => {
  const dataStore = file_box.value.img;
  Fn_upload(event, img_sizeLimit, img_supported, dataStore);
  // event.target.value = null;
};

const imgDelete = () => {
  file_box.value.img = { fileId: 0 };
};

// form rules -------
const schema = Yup.object().shape({
  title_CN: Yup.string().required("請輸入標題"),
  img: Yup.mixed()
    .test("imgType", img_typeErrMsg, (value) => {
      if (value) {
        return img_supported.includes(value.name.split(".").at(-1));
      } else return true;
    })
    .test("imgSize", img_sizeErrMsg, (value) => {
      if (value) return value.size <= img_sizeLimit;
      else return true;
    }),
});

// submit -------
const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");
  const { data } = await postCSR();

  if (data.status) {
    fileSubmit();
    if (promises.value.length) await Promise.all(promises.value);
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "CSRList" });
  document.querySelector("body").classList.remove("play", "add");
};

function fileSubmit() {
  Fn_fileCheck("add", file_box.value.img, upload_standard, promises.value);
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
  localStorage.removeItem("previewDataType");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_post.value));
  localStorage.setItem(
    "previewDataType",
    JSON.stringify(
      dropdown_CSR.value.find(
        (item) => item.parameterValue === param_post.value.category
      )
    )
  );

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
      id="CSRAdd"
      name="CSRAdd"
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
            <span class="sTitle">月份</span>
            <label>
              <select v-model="param_post.month">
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
            <label for="">
              <select v-model="param_post.category">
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
                v-model="param_post.title_CN"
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
                v-model="param_post.title_ENG"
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
                  name="img"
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
      </div>
    </Form>

    <div class="btnBox editBtn">
      <a href="javascript:;" class="btn yellow" @click="openPreview(19)">
        <SvgImg name="search"></SvgImg> 預覽</a
      >
      <button type="submit" title="新增" class="btn green save" form="CSRAdd">
        <SvgImg name="upload"></SvgImg>新增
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
</template>

<style lang="scss" scoped src="@/assets/style/searchBox.scss"></style>
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
