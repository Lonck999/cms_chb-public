<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useReportStore } from "@/stores/FnPage/Report";
import { useGeneralStore } from "@/stores/General.js";
import { Base64 } from "@/assets/Javascript/index.js";
import { useFileStore } from "@/stores/File";
import { usePreview } from "@/stores/Preview";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";

const router = useRouter();

const store_common = useCommonData();
const { dropdown_reportType } = storeToRefs(store_common);
const { getDropdownReportType } = store_common;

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
  // file_typeMsg,
  img_sizeErrMsg,
  img_sizeLimit,
  img_supported,
  img_typeErrMsg,
  img_typeMsg,
  intPrimaryKey,
  postFileUpload,
} = store_file;

const store_report = useReportStore();
const { param_post } = storeToRefs(store_report);
const { postReport, intParamPost, upload_standard } = store_report;

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getDropdownReportType()]);
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async() => {
  intParamPost();
  intPrimaryKey();
  await deleteFile();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "Report");
});

// preset value for empty -------
const curYear = dayjs().year();
param_post.value.year = curYear;

// -------
// const schema = Yup.object().shape({
//   title_CN: Yup.string().required("請輸入標題"),
//   file_CN: Yup.mixed()
//     .test("fileType", file_typeErrMsg, (value) => {
//       if (value) return file_supported.includes(value.name.split(".").at(-1));
//       else return true;
//     })
//     .test("fileSize", file_sizeErrMsg, (value) => {
//       if (value) return value.size <= file_sizeLimit;
//       else return true;
//     }),
//   file_ENG: Yup.mixed()
//     .test("fileType", file_typeErrMsg, (value) => {
//       if (value) return file_supported.includes(value.name.split(".").at(-1));
//       else return true;
//     })
//     .test("fileSize", file_sizeErrMsg, (value) => {
//       if (value) return value.size <= file_sizeLimit;
//       else return true;
//     }),
//   img_CN: Yup.mixed()
//     .test("imgType", img_typeErrMsg, (value) => {
//       if (value) return img_supported.includes(value.name.split(".").at(-1));
//       else return true;
//     })
//     .test("imgSize", img_sizeErrMsg, (value) => {
//       if (value) return value.size <= img_sizeLimit;
//       else return true;
//     }),
//   img_ENG: Yup.mixed()
//     .test("imgType", img_typeErrMsg, (value) => {
//       if (value) return img_supported.includes(value.name.split(".").at(-1));
//       else return true;
//     })
//     .test("imgSize", img_sizeErrMsg, (value) => {
//       if (value) return value.size <= img_sizeLimit;
//       else return true;
//     }),
// });

const schema = computed(() => {
  if (file_box.value.CN.file.fileName && file_box.value.ENG.file.fileName)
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
const file_typeMsg = ".jpg, .jpeg, .png, .pdf, .doc, .docx, .txt";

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
  file_box.value[lang].file = { name: lang, fileId: 0 };
  file_empty.value[lang] = true;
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

  if (!file_box.value.CN.file.fileName && !file_box.value.ENG.file.fileName) {
    file_empty.value.CN = true;
    file_empty.value.ENG = true;

    await nextTick();
    onInvalidSubmit(-200);
    document.querySelector("body").classList.remove("play", "add");
    return;
  }

  const { data } = await postReport();
  if (data.status) {
    fileSubmit();
    if (promises.value.length) await Promise.all(promises.value);
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "add");
    return;
  }

  router.push({ name: "ReportList" });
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
const openPreview = async(i) => {
  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.removeItem("previewDataType");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_post.value));
  localStorage.setItem(
    "previewDataType",
    JSON.stringify(
      dropdown_reportType.value.find(
        (item) => item.value === param_post.value.category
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
      id="reportAdd"
      name="reportAdd"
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
          <div class="selectBox">
            <span class="sTitle">分類</span>
            <label>
              <select v-model="param_post.category">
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
                v-model="param_post.title_CN"
                placeholder="必填"
              />
              <p class="errorMessage" v-show="errors.title_CN">
                {{ errors.title_CN }}
              </p>
            </label>

            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.title_ENG }"
            >
              <span class="sTitle">Title</span>
              <Field
                type="text"
                name="title_ENG"
                v-model="param_post.title_ENG"
                placeholder="English"
              />

              <p class="errorMessage" v-show="errors.title_ENG">
                {{ errors.title_ENG }}
              </p>
            </label>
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
            <!-- file
            <pre>{{ file }}</pre> -->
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
      </div>
    </Form>

    <div class="btnBox editBtn">
      <a href="javascript:;" class="btn yellow" @click="openPreview(4)">
        <SvgImg name="search"></SvgImg> 預覽</a
      >
      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="reportAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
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
</template>

<style lang="scss" scoped src="@/assets/style/searchBox.scss"></style>
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
