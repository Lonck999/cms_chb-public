<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useFinancialAnnual } from "@/stores/FnPage/FinancialAnnual";
import { useGeneralStore } from "@/stores/General.js";
import { useFileStore } from "@/stores/File";
import { Base64 } from "@/assets/Javascript/index.js";
import { usePreview } from "@/stores/Preview";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";

const router = useRouter();

const store_general = useGeneralStore();
const { generalYearRange } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit } = store_general;

const store_file = useFileStore();
const { primaryKey } = storeToRefs(store_file);
const {
  file_dataStandard,
  file_sizeErrMsg,
  file_sizeLimit,
  file_supported,
  file_typeErrMsg,
  file_typeMsg,
  img_sizeErrMsg,
  img_sizeLimit,
  img_supported,
  img_typeErrMsg,
  img_typeMsg,
  intPrimaryKey,
  postFileUpload,
} = store_file;

const store_financialAnnual = useFinancialAnnual();
const { param_post } = storeToRefs(store_financialAnnual);
const { postFinancialAnnual, intParamPost, upload_standard } =
  store_financialAnnual;

onUnmounted(async () => {
  intParamPost();
  intPrimaryKey();
  await deleteFile();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "FinancialAnnual");
});

// preset value for empty -------
const curYear = dayjs().year();
param_post.value.year = curYear;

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
  img_CN: Yup.mixed()
    .test("imgType", img_typeErrMsg, (value) => {
      if (value) return img_supported.includes(value.name.split(".").at(-1));
      else return true;
    })
    .test("imgSize", img_sizeErrMsg, (value) => {
      if (value) return value.size <= img_sizeLimit;
      else return true;
    }),
  img_ENG: Yup.mixed()
    .test("imgType", img_typeErrMsg, (value) => {
      if (value) return img_supported.includes(value.name.split(".").at(-1));
      else return true;
    })
    .test("imgSize", img_sizeErrMsg, (value) => {
      if (value) return value.size <= img_sizeLimit;
      else return true;
    }),
});

// file & img upload -------
const file_box = ref({
  CN: {
    lang: "CN",
    file: { name: "CN", ...file_dataStandard },
    cover: { name: "CN", ...file_dataStandard },
  },
  ENG: {
    lang: "ENG",
    file: { name: "ENG", ...file_dataStandard },
    cover: { name: "ENG", ...file_dataStandard },
  },
});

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
  } else fileDelete(lang);

  event.target.value = null;
};

const fileDelete = (lang) => {
  file_box.value[lang].file = { name: lang, fileId: 0 };
};

const imgUpload = async (event, lang) => {
  const file = event?.target?.files?.[0];
  if (file?.size > img_sizeLimit) return imgDelete(lang);
  if (!img_supported.includes(file?.name.split(".").at(-1)))
    return imgDelete(lang);

  const previewUrl = await Base64(file);
  file_box.value[lang].cover.fileId = 0;
  file_box.value[lang].cover.fileName = file.name;
  file_box.value[lang].cover.filePath = previewUrl;
  file_box.value[lang].cover.fileType = file.name.split(".").at(-1);
  file_box.value[lang].cover.fileBase64String = await Base64(
    event.target.files[0]
  );

  event.target.value = null;
};

const imgDelete = (lang) => {
  file_box.value[lang].cover = { name: lang, fileId: 0 };
};

// submit -------
const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  const { data } = await postFinancialAnnual();

  if (data.status) {
    fileSubmit();
    if (promises.value.length) await Promise.all(promises.value);
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "add");
    return;
  }

  router.push({ name: "FinancialAnnualList" });
  document.querySelector("body").classList.remove("play", "add");
};

function fileSubmit() {
  fileCheck("CN", "file");
  fileCheck("CN", "cover");
  fileCheck("ENG", "file");
  fileCheck("ENG", "cover");
}

function fileCheck(lang, type) {
  const item = file_box.value[lang][type];

  if (item.fileId !== 0) return;
  if (item.fileName) {
    const param = {
      ...item,
      ...upload_standard[lang][type],
      primaryKey: primaryKey.value,
    };

    promises.value.push(postFileUpload(param));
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
      id="financialAnnualAdd"
      name="financialAnnualAdd"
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

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">連結</span></label>
          <div class="laminate">
            <label class="textType col-lg-12">
              <span class="sTitle">繁中</span>
              <input
                type="text"
                v-model="param_post.link_CN"
                placeholder="連結"
              />
            </label>

            <label class="textType col-lg-12">
              <span class="sTitle">Link</span>
              <input
                type="text"
                v-model="param_post.link_ENG"
                placeholder="English"
            /></label>
          </div>
        </div>

        <p class="rowLine" />
        <!-- v-for file + img -->
        <template v-for="file in file_box" :key="file.lang">
          <div class="col-lg-12">
            <label class="textType">
              <span class="sTitle">
                {{ file.lang === "CN" ? "中文版" : "英文版" }}
              </span>
            </label>

            <div class="laminate">
              <div class="col-lg-6">
                <FileUploadBox
                  :fieldName="`file_${file.lang}`"
                  :dataStore="file.file"
                  :errorStatus="!!errors[`file_${file.lang}`]"
                  :fileSizeLimit="file_sizeLimit"
                  :fileTypeMsg="file_typeMsg"
                  @fileUpload="(event) => fileUpload(event, file.lang)"
                  @fileDelete="fileDelete(file.lang)"
                >
                  <template #boxTitle>
                    <p class="ssTitle">檔案上傳</p>
                  </template>

                  <template #errorMessage>
                    <p
                      class="errorMessage"
                      v-show="errors[`file_${file.lang}`]"
                    >
                      {{ errors[`file_${file.lang}`] }}
                    </p>
                  </template>
                </FileUploadBox>
              </div>

              <div class="col-lg-6">
                <div class="imgUpBox plural">
                  <span class="ssTitle">封面上傳</span>
                  <label class="imgUp">
                    <div
                      :class="{
                        error: errors[`img_${file.lang}`],
                        show_img_preview: file_box[file.lang].cover?.filePath,
                      }"
                    >
                      <Field
                        type="file"
                        name="img_CN"
                        @change="imgUpload($event, file.lang)"
                        accept=".jpg,.jpeg,.png,.webp"
                      />
                      <p v-if="!file_box[file.lang].cover?.filePath">
                        <span>選取圖片上傳</span>
                        <span>點擊瀏覽您的檔案</span>
                      </p>
                      <img
                        v-else
                        :src="file_box[file.lang].cover.filePath"
                        alt="upload preview"
                      />
                    </div>
                    <p
                      v-if="file_box[file.lang].cover?.filePath"
                      class="remind"
                    >
                      {{ file_box[file.lang].cover.fileName }}
                    </p>
                    <b v-else class="remind">
                      圖片大小限制
                      {{ img_sizeLimit / 1024 / 1024 }}Mb，限 {{ img_typeMsg }}
                    </b>
                  </label>
                  <p class="errorMessage" v-if="errors[`img_${file.lang}`]">
                    {{ errors[`img_${file.lang}`] }}
                  </p>
                  <div
                    v-show="file_box[file.lang].cover?.filePath"
                    class="btnBox"
                  >
                    <a
                      href="javascript:;"
                      class="btn redLight"
                      @click="imgDelete(file.lang)"
                    >
                      <SvgImg name="del"></SvgImg>刪除
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
        <!-- <template v-for="item in file_box" :key="item.lang">
          <div class="col-lg-6">
            <div class="imgUpBox plural file">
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
            </div>
          </div>
        </template> -->
      </div>
    </Form>

    <div class="btnBox editBtn">
      <a href="javascript:;" class="btn yellow" @click="openPreview(5)">
        <SvgImg name="search"></SvgImg> 預覽</a
      >
      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="financialAnnualAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
      </button>

      <router-link
        :to="{ name: 'FinancialAnnualList' }"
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
