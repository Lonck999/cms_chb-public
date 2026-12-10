<script setup>
import { ref, onMounted, onUnmounted, computed, watchEffect } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useArchiveStore } from "@/stores/ArchiveCenter";
import { useFinancialQuarterly } from "@/stores/FnPage/FinancialQuarterly";
import { useGeneralStore } from "@/stores/General.js";
import { useReviewData } from "@/stores/Review";
import { useFileStore } from "@/stores/File";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import SvgImg from "@/components/Svg.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import LightBox from "@/components/LightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();
const route = useRoute();

const store_general = useGeneralStore();
const { generalYearRange, showConfirmLightBox } = storeToRefs(store_general);
const { quarterTrans, leaveSettingPage, onInvalidSubmit, edit_actionBtnName } =
  store_general;

const store_file = useFileStore();
const { file_box } = storeToRefs(store_file);
const {
  file_sizeLimit,
  file_supported,
  file_typeErrMsg,
  file_sizeErrMsg,
  file_typeMsg,
  intURL,
  Fn_fileUpload,
} = store_file;

const store_archiveCenter = useArchiveStore();
const { param_get, data_get, param_put } = storeToRefs(store_archiveCenter);
const { getArchive, putArchive, intParamGet } = store_archiveCenter;

const currentBackStageId = Number(route.params.id);

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  param_get.value.archiveCenterId = currentBackStageId;

  await Promise.all([getArchive()]);
  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  param_put.value = JSON.parse(JSON.stringify(data_get.value.info));

  // Object.keys(param_put.value).forEach((key) => {
  //   if (data_get.value.info[key]) {
  //     param_put.value[key] = data_get.value.info[key];
  //   }
  // });

  if (param_put.value.archiveCenterFile) {
    param_put.value.archiveCenterFile.fileType =
      param_put.value.archiveCenterFile?.fileName.split(".").at(-1);
  }

  if (param_put.value.archiveCenterReviewFile) {
    param_put.value.archiveCenterReviewFile.fileType =
      param_put.value.archiveCenterReviewFile?.fileName.split(".").at(-1);
  }
}

onUnmounted(async () => {
  intParamGet();
  intParamPostReview();
  intURL();

  param_put.value = {};
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "ArchiveCenter");
});

// -------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      file: Yup.mixed()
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

// file -------
const file_empty = ref(false);
const fileDelete = (dataStore) => {
  dataStore.fileName = "";
  dataStore.fileBase64String = "";
  dataStore.fileType = "";
  intURL();
  dataStore.filePath = "";
  // if (
  //   param_put.value.archiveCenterFile &&
  //   param_put.value.archiveCenterReviewFile
  // ) {
  //   Fn_fileDelete("archiveCenterReviewFile");
  // }

  // if (param_put.value.archiveCenterReviewFile?.fileName)
  //   Fn_fileDelete("archiveCenterReviewFile");
  // else Fn_fileDelete("archiveCenterFile");
};

function Fn_fileDelete(dataStore) {
  param_put.value[dataStore].fileName = "";
  param_put.value[dataStore].fileBase64String = "";
  param_put.value[dataStore].fileType = "";
  intURL();
  param_put.value[dataStore].filePath = "";
}

// submit -------
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  if (reviewState.value) await postReviewArchive();
  else {
    if (
      param_put.value.archiveCenterFile &&
      param_put.value.archiveCenterReviewFile &&
      !param_put.value.archiveCenterReviewFile.fileName
    ) {
      file_empty.value = true;
      document.querySelector("body").classList.remove("play", "add");
      return;
    } else if (param_put.value.archiveCenterReviewFile) {
      if (!param_put.value.archiveCenterReviewFile.fileName) {
        file_empty.value = true;
        document.querySelector("body").classList.remove("play", "add");
        return;
      }
    } else if (param_put.value.archiveCenterFile) {
      if (!param_put.value.archiveCenterFile.fileName) {
        file_empty.value = true;
        document.querySelector("body").classList.remove("play", "add");
        return;
      }
    }

    let param_target;

    // if (param_put.value.archiveCenterReviewFile?.fileName)
    //   param_target = param_put.value.archiveCenterReviewFile;
    // else param_target = param_put.value.archiveCenterFile;

    if (
      param_put.value.archiveCenterFile &&
      param_put.value.archiveCenterReviewFile
    ) {
      param_target = param_put.value.archiveCenterReviewFile;
    } else if (param_put.value.archiveCenterReviewFile) {
      param_target = param_put.value.archiveCenterReviewFile;
    } else if (param_put.value.archiveCenterFile) {
      param_target = param_put.value.archiveCenterFile;
    }

    param_target.archiveCenterId = currentBackStageId;

    const { data } = await putArchive(param_target);

    if (data.status) {
    } else {
      put_errorMessage.value = data.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    }
  }

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "ArchiveCenterList" });

  document.querySelector("body").classList.remove("play", "add");
};

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");
const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));

const store_review = useReviewData();
const { postReviewArchive, intParamPostReview } = store_review;
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

const reviewState = computed(
  () =>
    isReview &&
    param_put.value?.reviewStatus === "Reviewing" &&
    (isSuperManager ||
      userDepartment === data_get.value.info?.departmentCode ||
      !data_get.value.info?.departmentCode)
);

// Center vs CenterReview think-------
// review 只會在「審核狀態」出現，只有一個特例(是新增駁回)
</script>

<template>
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
      id="archiveCenterEdit"
      name="archiveCenterEdit"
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
          :frontHasData="!!param_put.archiveCenterId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <template
          v-if="
            param_put.archiveCenterFile && param_put.archiveCenterReviewFile
          "
        >
          <p class="sTitle mb_0d75rem">原上傳檔案</p>
          <p class="ssTitle mb_0d75rem">
            連結：{{ param_put.archiveCenterFile?.filePath }}
          </p>
        </template>

        <template v-if="param_put.archiveCenterFile">
          <div
            class="col-lg-6 123"
            :class="{
              fileUploadBoxDisable:
                param_put.archiveCenterFile &&
                param_put.archiveCenterReviewFile,
            }"
          >
            <FileUploadBox
              fieldName="file"
              :dataStore="param_put.archiveCenterFile"
              :errorStatus="
                !!errors.file ||
                (file_empty && !param_put.archiveCenterFile.fileName)
              "
              :fileSizeLimit="file_sizeLimit"
              :fileTypeMsg="file_typeMsg"
              @fileUpload="
                (event) =>
                  Fn_fileUpload(
                    event,
                    param_put.archiveCenterFile,
                    fileDelete,
                    () => (file_empty = false)
                  )
              "
              @fileDelete="fileDelete"
            >
              <template #boxTitle>
                <p
                  class="mb-0d75rem"
                  :class="
                    param_put.archiveCenterFile &&
                    param_put.archiveCenterReviewFile
                      ? 'ssTitle'
                      : 'sTitle'
                  "
                >
                  檔案上傳
                </p>
              </template>

              <template #errorMessage>
                <p class="errorMessage" v-show="errors.file">
                  {{ errors.file }}
                </p>
                <p
                  class="errorMessage"
                  v-show="file_empty && !param_put.archiveCenterFile.fileName"
                >
                  請上傳檔案
                </p>
              </template>
            </FileUploadBox>
          </div>

          <div class="col-lg-6">
            <span
              :class="
                param_put.archiveCenterFile && param_put.archiveCenterReviewFile
                  ? 'ssTitle'
                  : 'sTitle'
              "
              >備註</span
            >
            <label for="">
              <textarea
                class="remark"
                v-model="param_put.archiveCenterFile.remark"
                :disabled="
                  param_put.reviewStatus === 'Reviewing' ||
                  (param_put.archiveCenterFile &&
                    param_put.archiveCenterReviewFile)
                "
                maxlength="200"
              >
              </textarea>
            </label>
          </div>
        </template>

        <template
          v-if="
            param_put.archiveCenterFile && param_put.archiveCenterReviewFile
          "
        >
          <p class="rowLine" />
          <p class="sTitle mb_0d75rem">新上傳檔案</p>
        </template>

        <template v-if="param_put.archiveCenterReviewFile">
          <div
            class="col-lg-6"
            :class="{
              fileUploadBoxDisable:
                (param_put.archiveCenterFile &&
                param_put.archiveCenterReviewFile) && param_put.reviewStatus === 'Reviewing',
            }"
          >
            <FileUploadBox
              fieldName="file"
              :dataStore="param_put.archiveCenterReviewFile"
              :errorStatus="
                !!errors.file ||
                (file_empty && !param_put.archiveCenterReviewFile.fileName)
              "
              :fileSizeLimit="file_sizeLimit"
              :fileTypeMsg="file_typeMsg"
              @fileUpload="
                (event) =>
                  Fn_fileUpload(
                    event,
                    param_put.archiveCenterReviewFile,
                    fileDelete,
                    () => (file_empty = false)
                  )
              "
              @fileDelete="fileDelete"
            >
              <template #boxTitle>
                <p
                  class="mb-0d75rem"
                  :class="
                    param_put.archiveCenterFile &&
                    param_put.archiveCenterReviewFile
                      ? 'ssTitle'
                      : 'sTitle'
                  "
                >
                  檔案上傳
                </p>
              </template>

              <template #errorMessage>
                <p class="errorMessage" v-show="errors.file">
                  {{ errors.file }}
                </p>
                <p
                  class="errorMessage"
                  v-show="
                    file_empty && !param_put.archiveCenterReviewFile.fileName
                  "
                >
                  請上傳檔案
                </p>
              </template>
            </FileUploadBox>
          </div>

          <div class="col-lg-6">
            <span
              :class="
                param_put.archiveCenterFile && param_put.archiveCenterReviewFile
                  ? 'ssTitle'
                  : 'sTitle'
              "
              >備註</span
            >
            <label for="">
              <textarea
                class="remark"
                v-model="param_put.archiveCenterReviewFile.remark"
                :disabled="param_put.reviewStatus === 'Reviewing'"
                maxlength="200"
              >
              </textarea>
            </label>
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
        form="archiveCenterEdit"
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
        :to="{ name: 'ArchiveCenterList' }"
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
<style lang="scss" scoped>
.fileUploadBoxDisable {
  :deep(.upload_box) {
    pointer-events: none;
  }

  :deep(.btnBox) {
    pointer-events: none;
  }

  :deep(.del) {
    pointer-events: none;
  }
}
</style>
