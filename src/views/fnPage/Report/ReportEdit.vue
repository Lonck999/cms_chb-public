<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useReportStore } from "@/stores/FnPage/Report";
import { useGeneralStore } from "@/stores/General";
import { useReviewData } from "@/stores/Review";
import { useFileStore } from "@/stores/File";
import { Base64 } from "@/assets/Javascript/index.js";
import { useReVersionStore } from "@/stores/ReVersion";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import SvgImg from "@/components/Svg.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import LightBox from "@/components/LightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();
const route = useRoute();

const store_common = useCommonData();
const { dropdown_reportType } = storeToRefs(store_common);
const { getDropdownReportType } = store_common;

const store_general = useGeneralStore();
const { generalYearRange, showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit, edit_actionBtnName } = store_general;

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
  postFileDelete,
  postFileUpload,
} = store_file;

const store_report = useReportStore();
const { param_get, data_get, param_put } = storeToRefs(store_report);
const { getReport, putReport, intParamGet, upload_standard } = store_report;

const currentBackStageId = Number(route.params.id);

const show_previewLightbox = ref(false);
onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  param_get.value.ReportBackStageId = currentBackStageId;
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await Promise.all([getDropdownReportType(), getReport()]);
  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

const files = ["file_CN", "file_ENG", "cover_CN", "cover_ENG"];
function dataTrans() {
  if (!data_get.value?.info) return;
  Object.keys(data_get.value.info).forEach((item) => {
    if (files.includes(item)) return fileTrans(item);
    param_put.value[item] = data_get.value.info[item];
  });

  function fileTrans(key) {
    const source = data_get.value.info[key];
    if (!source?.fileName) return;

    const lang = key.split("_").at(1);
    const type = key.split("_").at(0);
    const file_store = file_box.value[lang][type];

    Object.keys(file_store).forEach((item) => {
      if (source[item]) file_store[item] = source[item];
    });

    file_store.fileType = file_store.fileName.split(".").at(-1);
  }
}

onUnmounted(async () => {
  intParamGet();
  intParamPostReview();
  intPrimaryKey();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "Report");
});

// -------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else if (
    file_box.value.CN.file.fileName &&
    file_box.value.ENG.file.fileName
  )
    return Yup.object().shape({
      title_CN: Yup.string().required("請輸入標題"),
      title_ENG: Yup.string().required("請輸入標題"),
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
      img_CN: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
      img_ENG: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
    });
  else if (file_box.value.CN.file.fileName) {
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
      img_CN: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
      img_ENG: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
    });
  } else if (file_box.value.ENG.file.fileName) {
    return Yup.object().shape({
      title_ENG: Yup.string().required("請輸入標題"),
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
      img_CN: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
      img_ENG: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
    });
  } else {
    return Yup.object().shape({
      // title_CN: Yup.string().required("請輸入標題"),
      // title_ENG: Yup.string().required("請輸入標題"),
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
      img_CN: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
      img_ENG: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
    });
  }
});

// 暫時不抽出共用，觀察後續檔案上傳方式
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

const file_empty = ref({ CN: false, ENG: false });
const fileUpload = async (event, lang) => {
  const file = event?.target?.files?.[0];
  if (file?.size > file_sizeLimit) {
    fileDelete(lang);
    return;
  }
  if (!file_supported.includes(file?.name.split(".").at(-1))) return;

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
  file_box.value[lang].file = { name: lang, fileId: 0 };
  file_empty.value[lang] = true;
};

const imgUpload = async (event, lang) => {
  const file = event?.target?.files?.[0];
  if (file?.size > img_sizeLimit) {
    imgDelete(lang);
    return;
  }
  if (!img_supported.includes(file?.name.split(".").at(-1))) {
    imgDelete(lang);
    return;
  }

  // if(file){}else imgDelete()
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
  document.querySelector("body").classList.add("play", "save");

  if (reviewState.value) await postReviewReport();
  else {
    if (!file_box.value.CN.file.fileName && !file_box.value.ENG.file.fileName) {
      file_empty.value.CN = true;
      file_empty.value.ENG = true;

      await nextTick();
      onInvalidSubmit(-200);
      document.querySelector("body").classList.remove("play", "save");
      return;
    }

    const { data } = await putReport();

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
    : router.push({ name: "ReportList" });

  document.querySelector("body").classList.remove("play", "save");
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
  } else {
    const param = {
      ...upload_standard[lang][type],
      fileId: [data_get.value.info[`${type}_${lang}`].fileId],
      primaryKey: primaryKey.value,
    };

    promises.value.push(postFileDelete(param));
  }
}

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { postReviewReport, intParamPostReview } = store_review;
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
const { reReport } = store_reVersion;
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
      dropdown_reportType.value.find(
        (item) => item.value === param_put.value.category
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
    :Fn_confirm="reReport"
    :Fn_param1="currentBackStageId"
    nextRouteName="ReportList"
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
            @click="openPreview(4)"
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
      id="reportEdit"
      name="reportEdit"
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
          :frontHasData="!!param_put.reportId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />
        <div class="col-lg-12">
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

        <div class="col-lg-12">
          <div class="selectBox">
            <span class="sTitle">分類</span>
            <label>
              <select v-model="param_put.category">
                <option
                  v-for="category in dropdown_reportType"
                  :key="category.value"
                  :value="category.value"
                >
                  {{ category.text_CN }}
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
              </p></label
            >
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.title_ENG }"
            >
              <span class="sTitle">Title</span>
              <Field
                type="text"
                name="title_ENG"
                v-model="param_put.title_ENG"
                placeholder="English"
              />
              <p class="errorMessage" v-show="errors.title_ENG">
                {{ errors.title_ENG }}
              </p>
            </label>
          </div>
        </div>

        <p class="rowLine" />
        <!-- v-for file + cover -->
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
                  :errorStatus="
                    !!errors[`file_${file.lang}`] ||
                    (file_empty.CN && file_empty.ENG)
                  "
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
                      v-show="
                        errors[`file_${file.lang}`] ||
                        (file_empty.CN && file_empty.ENG)
                      "
                    >
                      {{
                        errors[`file_${file.lang}`]
                          ? errors[`file_${file.lang}`]
                          : "請上傳檔案"
                      }}
                    </p>
                  </template>
                </FileUploadBox>

                <!-- <div class="imgUpBox plural file">
                  <span class="ssTitle">檔案上傳</span>
                  <label class="imgUp">
                    <div
                      :class="{
                        errorType:
                          errors[`file_${file.lang}`] || file_empty[file.lang],
                      }"
                    >
                      <Field
                        type="file"
                        name="file_CN"
                        @change="fileUpload($event, file.lang)"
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
                  <p
                    class="errorMessage"
                    v-show="
                      errors[`file_${file.lang}`] || file_empty[file.lang]
                    "
                  >
                    {{
                      errors[`file_${file.lang}`]
                        ? errors[`file_${file.lang}`]
                        : "請上傳檔案"
                    }}
                  </p>
                  <div
                    class="showFileBox"
                    v-show="file_box[file.lang].file.fileName"
                  >
                    <ul>
                      <li :class="file_box[file.lang].file.fileType">
                        <a href="javascript:;" class="name">
                          <b>{{ file_box[file.lang].file.fileName }}</b>
                        </a>
                        <a
                          href="javascript:;"
                          title="刪除"
                          class="del"
                          @click="fileDelete(file.lang)"
                          ><SvgImg name="del"></SvgImg
                        ></a>
                      </li>
                    </ul>
                    <div class="btnBox">
                      <router-link
                        to=""
                        title="刪除"
                        @click="fileDelete(file.lang)"
                        class="btn redLight"
                      >
                        <SvgImg name="del"></SvgImg>刪除
                      </router-link>
                    </div>
                  </div>
                </div> -->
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
        @click="openPreview(4)"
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
        form="reportEdit"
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
        :to="{ name: 'ReportList' }"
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
