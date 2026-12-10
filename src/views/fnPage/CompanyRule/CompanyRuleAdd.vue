<script setup>
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useCompanyRuleStore } from "@/stores/FnPage/CompanyRule";
import { useGeneralStore } from "@/stores/General";
import { useFileStore } from "@/stores/File";
import { useCategoryStore } from "@/stores/FnPage/Category";
import { usePreview } from "@/stores/Preview";

import { Base64 } from "@/assets/Javascript/index.js";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();

const store_category = useCategoryStore();
const { param_get: param_getCategory, data_get: data_getCategory } =
  storeToRefs(store_category);
const { getCategory, intParamGet: intParamCategory } = store_category;

const store_common = useCommonData();
const { dropdown_companyRule } = storeToRefs(store_common);
const { getDropdownCompanyRule } = store_common;

const store_general = useGeneralStore();
const { leaveSettingPage, onInvalidSubmit } = store_general;

const store_file = useFileStore();
const { file_box } = storeToRefs(store_file);
const {
  file_sizeLimit,
  file_supported,
  file_typeErrMsg,
  file_sizeErrMsg,
  file_typeMsg,
  // fileUpload,
  // fileDelete,
  intPrimaryKey,
  intFileBox,
  Fn_fileCheck,
  Fn_upload,
} = store_file;

const store_companyRule = useCompanyRuleStore();
const { param_post } = storeToRefs(store_companyRule);
const { postCompanyRule, intParamPost, upload_standard } = store_companyRule;

onMounted(async () => {
  param_getCategory.value.ParameterType = "CompanyRuleType";

  document.querySelector("body").classList.add("play", "load");
  await getCategory();
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamPost();
  intPrimaryKey();
  intFileBox();
  intParamCategory();
  await deleteFile();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "CompanyRule");
});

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

// lightbox -------
const showLightBox = ref(false);
const post_res = ref({});

// submit -------
const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  if (!file_box.value.CN.file.fileName && !file_box.value.ENG.file.fileName) {
    file_empty.value.CN = true;
    file_empty.value.ENG = true;

    await nextTick();
    onInvalidSubmit();
    document.querySelector("body").classList.remove("play", "add");
    return;
  }

  const { data } = await postCompanyRule();

  if (data.status) {
    fileSubmit();
    if (promises.value.length) await Promise.all(promises.value);
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "CompanyRuleList" });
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
const openPreview = async (i) => {
  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.removeItem("previewDataType");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_post.value));
  localStorage.setItem(
    "previewDataType",
    JSON.stringify(
      data_getCategory.value.infos.find(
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
      id="companyRuleAdd"
      name="companyRuleAdd"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      @keydown.enter.prevent=""
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <div class="col-lg-12">
          <div class="selectBox">
            <span class="sTitle">分類</span>
            <label>
              <select v-model="param_post.category">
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
                errors[`file_${item.lang}`] || (file_empty.CN && file_empty.ENG)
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
      </div>
    </Form>

    <div class="btnBox editBtn">
      <a href="javascript:;" class="btn yellow" @click="openPreview(9)">
        <SvgImg name="search"></SvgImg> 預覽</a
      >
      <button
        type="submit"
        form="companyRuleAdd"
        title="新增"
        class="btn green save"
      >
        <SvgImg name="upload"></SvgImg>新增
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
</template>

<style lang="scss" scoped src="@/assets/style/searchBox.scss"></style>
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
