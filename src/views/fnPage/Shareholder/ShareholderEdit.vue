<script setup>
import { ref, onMounted, onUnmounted, computed, shallowRef } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { useCloned, useObjectUrl } from "@vueuse/core";

import { useShareholderStore } from "@/stores/FnPage/Shareholder";
import { useGeneralStore } from "@/stores/General.js";
import { useReviewData } from "@/stores/Review";
import { useFileStore } from "@/stores/File";
import { useReVersionStore } from "@/stores/ReVersion";
import { useCommonData } from "@/stores/common";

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
import { NConfigProvider, NTimePicker } from "naive-ui";
import {
  focusStatus,
  blur,
  hrs,
  mins,
  themeOverrides,
} from "@/assets/Javascript/naiveTimePicker";
import { Base64 } from "@/assets/Javascript/index.js";
import { isObject } from "chart.js/helpers";

const router = useRouter();
const route = useRoute();

const store_general = useGeneralStore();
const { generalYearRange, showConfirmLightBox } = storeToRefs(store_general);
const {
  dateFormat,
  timeFormat,
  dateTrans,
  timeTrans,
  leaveSettingPage,
  onInvalidSubmit,
  edit_actionBtnName,
} = store_general;

const store_file = useFileStore();
const { primaryKey } = storeToRefs(store_file);
const {
  file_sizeErrMsg,
  file_sizeLimit,
  file_supported,
  file_typeErrMsg,
  file_typeMsg,
  intPrimaryKey,
  postFileDelete,
  postFileUpload,
  putFileUpdate,
} = store_file;

const store_common = useCommonData();
const { dropdown_shareholderType } = storeToRefs(store_common);
const { getDropdownShareholderType } = store_common;

const store_shareholder = useShareholderStore();
const { param_get, data_get, param_put } = storeToRefs(store_shareholder);
const { getShareholder, putShareholder, intParamGet } = store_shareholder;

const currentBackStageId = Number(route.params.id);

const show_previewLightbox = ref(false);
const time = ref()
onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  param_get.value.ShareholderBackStageId = currentBackStageId;
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await Promise.all([getShareholder(), getDropdownShareholderType()]);
  dataTrans();

  if (param_put.value.time) {
    const res = param_put.value.time.split(":")
    time.value = { hours: res[0], minutes: res[1] };
  }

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
      // if (!file_box.value[item.groupNumber - 1]) addList();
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
      // if (!file_box.value[item.groupNumber - 1]) addList();
      fileBoxCheck(item);
      file_box.value[item.groupNumber - 1].file_ENG = {
        ...file_standard,
        ...item,
        fileType: item.fileName.split(".").at(-1),
      };
    });
  }

  if (!param_put.value.file_ENG?.length && !param_put.value.file_CN?.length) {
    file_box.value.push({
      file_CN: {
        groupNumber: 1,
        title: "",
        fileName: "",
        fileBase64String: "",
        file_Path: "",
        fileId: 0,
        errMsg: "",
      },
      file_ENG: {
        groupNumber: 1,
        title: "",
        fileName: "",
        fileBase64String: "",
        file_Path: "",
        fileId: 0,
        errMsg: "",
      },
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
  leaveSettingPage(to, "Shareholder");
});

// -----------------------------------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      date: Yup.mixed().test("time_required", "此為必填欄位", (value) => true),
    });
  }
});

const link_standard = {
  linkTitle_CN: "",
  linkTitle_ENG: "",
  link_CN: "",
  link_ENG: "",
  sort: null,
};

const addLinkRow = () => {
  param_put.value.shareholderLinksBackStage.push({
    ...link_standard,
    sort: param_put.value.shareholderLinksBackStage.length + 1,
  });
};

const linkDelete = (index) => {
  param_put.value.shareholderLinksBackStage.splice(index, 1);
};

// file data -------
const file_standard = {
  groupNumber: null,
  title: "",
  fileId: 0,
  fileName: "",
  fileBase64String: "",
  filePath: "",

  errMsg: "",
  textChange: false,
  imgChange: false,
};

// file part -------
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
  const file = event?.target?.files?.[0];

  if (!file?.name) return fileDelete(lang, index);
  if (file?.size > file_sizeLimit) {
    // 同等於Object.assign作法，用於更新物件
    file_box.value[index][`file_${lang}`] = {
      ...file_box.value[index][`file_${lang}`],
      fileName: "",
      fileId: 0,
      fileType: "",
      filePath: "",
      fileBase64String: "",
      errMsg: file_sizeErrMsg
    }
    return;
  }
  if (!file_supported.includes(file?.name.split(".").at(-1))) {
    // 同等於Object.assign作法，用於更新物件
    file_box.value[index][`file_${lang}`] = {
      ...file_box.value[index][`file_${lang}`],
      fileName: "",
      fileId: 0,
      fileType: "",
      filePath: "",
      fileBase64String: "",
      errMsg: file_typeErrMsg
    }
    return;
  }

  fileDelete(lang, index); // will check id in fileDelete

  // url_list.value[lang][index] = await Base64(file);
  url_list.value[lang][index] = useObjectUrl(file);

  // 同等於Object.assign作法，用於更新物件
  file_box.value[index][`file_${lang}`] = {
    ...file_box.value[index][`file_${lang}`],

    filePath: url_list.value[lang][index],

    fileName: file.name,
    fileId: 0,
    fileType: file.name.split(".").at(-1),
    fileBase64String: await Base64(event.target.files[0]),
    imgChange: true,
    errMsg: "",
  }
  // event.target.value = null;
};

const fileDelete = (lang, index) => {
  const target = file_box.value[index][`file_${lang}`];
  if (!!target.fileId) file_deleteBox.value[`file_${lang}`].push(target.fileId);

  // 同等於Object.assign作法，用於更新物件
  file_box.value[index][`file_${lang}`] = {
    ...file_box.value[index][`file_${lang}`],
    fileName: "",
    fileId: 0,
    fileType: "",
    filePath: "",
    fileBase64String: "",
    errMsg: ""
  };
};

// submit -------
const file_CN_upload = {
  primaryKey: null,
  pathNumber: 96,
  tableName: "ShareholdersBackStage",
  uploadType: "Chinese",
  isSingle: false,
};

const file_ENG_upload = {
  primaryKey: null,
  pathNumber: 97,
  tableName: "ShareholdersBackStage",
  uploadType: "English",
  isSingle: false,
};

const promises = ref([]);
const promises_delete = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "save");

  if (time.value) {
    param_put.value.time = timeTrans(time.value);
  }

  if (reviewState.value) await postReviewShareholder();
  else {
    param_put.value.date = dateTrans(param_put.value.date);

    const { data } = await putShareholder();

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
    : router.push({ name: "ShareholderList" });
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

const store_review = useReviewData();
const { postReviewShareholder, intParamPostReview } = store_review;
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

const reviewState = computed(() => {
  return (
    isReview &&
    param_put.value?.reviewStatus === "Reviewing" &&
    (isSuperManager ||
      userDepartment === data_get.value.info?.departmentCode ||
      !data_get.value.info?.departmentCode)
  );
});

// re version --------
const store_reVersion = useReVersionStore();
const { reShareholder } = store_reVersion;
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
  if (time.value) {
    param_put.value.time = timeTrans(time.value);
  }
  
  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.removeItem("previewFileData");
  localStorage.removeItem("previewBackStageId");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_put.value));
  localStorage.setItem("previewFileData", JSON.stringify(file_box.value));
  localStorage.setItem("previewBackStageId", currentBackStageId);
};

const closeEvent = () => {
  show_previewLightbox.value = false;
  sessionStorage.removeItem("fromReviewSet");
};
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reShareholder"
    :Fn_param1="currentBackStageId"
    nextRouteName="ShareholderList"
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
            @click="openPreview(1)"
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
      id="shareholderEdit"
      name="shareholderEdit"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <CalloutReviewEdit
          class="col-lg-12 statusDisplay"
          :frontHasData="!!param_put.shareholderId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-12">
          <span class="sTitle">類別</span>

          <div class="RCBox">
            <div class="editRCBox">
              <template
                v-for="option in dropdown_shareholderType"
                :key="option.value"
              >
                <label class="radio">
                  <input
                    type="radio"
                    v-model="param_put.shareholderNameType"
                    :value="option.value"
                  />
                  <b />
                  {{ option.text_CN }}
                </label>
              </template>
            </div>
          </div>
        </div>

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

        <div class="col-lg-6">
          <div class="textType" :class="{ errorType: errors.date }">
            <span class="sTitle">日期</span>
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
                  placeholder="日期"
                />
              </Field>
            </div>
            <p v-show="errors.date" class="errorMessage">
              {{ errors.date }}
            </p>
          </div>
        </div>
        <div class="col-lg-6">
          <label class="textType" :class="{ errorType: errors.date }">
            <span class="sTitle">時間</span>
            <div class="timeType">
              <Field type="time" name="time" v-slot="{ field }">
                <!-- <NTimePicker
                  v-bind="field"
                  v-model:formatted-value="param_put.time"
                  format="HH:mm"
                  value-format="HH:mm"
                  placeholder="時間"
                  :minutes="mins"
                  :input-readonly="true"
                  :actions="[null]"
                >
                  <template #icon>
                    <SvgImg name="clock" />
                  </template>
                </NTimePicker> -->
                <Datepicker
                  class="date_picker_fit"
                  v-model="time"
                  v-bind="field"
                  :format="timeFormat"
                  :clearable="false"
                  time-picker
                  autoApply
                  placeholder="時間"
                >
                  <template #input-icon>
                    <SvgImg name="clock" />
                  </template>
                </Datepicker>
              </Field>
            </div>
            <p v-show="errors.time" class="errorMessage">
              {{ errors.time }}
            </p>
          </label>
        </div>
        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">會場</span></label>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.venue_CN }"
            >
              <span class="sTitle">繁中</span>
              <Field
                type="text"
                name="venue_CN"
                v-model="param_put.venue_CN"
                placeholder="會場"
              />
              <p class="errorMessage" v-show="errors.venue_CN">
                {{ errors.venue_CN }}
              </p>
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">Venue</span>
              <input
                type="text"
                v-model="param_put.venue_ENG"
                placeholder="English"
              />
            </label>
          </div>
        </div>

        <div class="col-lg-12">
          <span class="sTitle">地點</span>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.location_CN }"
            >
              <span class="sTitle">繁中</span>
              <Field
                type="text"
                name="location_CN"
                v-model="param_put.location_CN"
                placeholder="地點"
              />
              <p class="errorMessage" v-show="errors.location_CN">
                {{ errors.location_CN }}
              </p>
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">Location</span>
              <input
                type="text"
                v-model="param_put.location_ENG"
                placeholder="English"
            /></label>
          </div>
        </div>

        <div class="col-lg-12">
          <span class="sTitle">會議連結</span>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.meetingLinkTitle_CN }"
            >
              <span class="sTitle">標題</span>
              <Field
                type="text"
                name="meetingLinkTitle_CN"
                v-model="param_put.meetingLinkTitle_CN"
                placeholder="標題"
              />
              <p class="errorMessage" v-show="errors.meetingLinkTitle_CN">
                {{ errors.meetingLinkTitle_CN }}
              </p>
            </label>

            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.meetingLinkTitle_ENG }"
            >
              <span class="sTitle">Title</span>
              <Field
                type="text"
                name="meetingLinkTitle_ENG"
                v-model="param_put.meetingLinkTitle_ENG"
                placeholder="Title"
              />
              <p class="errorMessage" v-show="errors.meetingLinkTitle_ENG">
                {{ errors.meetingLinkTitle_ENG }}
              </p>
            </label>

            <label class="textType col-lg-12">
              <span class="sTitle">連結</span>
              <input
                type="text"
                v-model="param_put.meetingLink"
                placeholder="URL Link"
              />
            </label>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="textType" :class="{ errorType: errors.lastTransferDate }">
            <span class="sTitle">最後過戶日</span>
            <div class="timeType">
              <Field type="date" name="lastTransferDate" v-slot="{ field }">
                <Datepicker
                  v-model="param_put.lastTransferDate"
                  v-bind="field"
                  class="date_picker_fit"
                  :enableTimePicker="false"
                  :clearable="false"
                  :format="dateFormat"
                  autoApply
                  hideOffsetDates
                  placeholder="最後過戶日"
                />
              </Field>
            </div>
            <p v-show="errors.lastTransferDate" class="errorMessage">
              {{ errors.lastTransferDate }}
            </p>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="selectBox">
            <span class="sTitle">董事改(輔)選否</span>
            <label>
              <select
                v-model="param_put.isDirectorReelection"
                :class="{ selectNull: param_put.isDirectorReelection == null }"
              >
                <option :value="null">請選擇</option>
                <option :value="true">是</option>
                <option :value="false">否</option>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div>

        <div class="col-lg-12">
          <span class="sTitle">表決權行使方式</span>
          <div class="laminate">
            <label class="col-lg-12">
              <span class="sTitle">繁中</span>
              <textarea v-model="param_put.votingMethod_CN"></textarea>
            </label>
            <label class="col-lg-12">
              <span class="sTitle">English</span>
              <textarea v-model="param_put.votingMethod_ENG"></textarea>
            </label>
          </div>
        </div>

        <p class="rowLine"></p>
        <div class="col-lg-12 ListArray">
          <label class="textType"><span class="sTitle">超連結</span></label>
          <div
            v-for="(link, index) in param_put.shareholderLinksBackStage"
            :key="link.sort"
            class="laminate flexDel"
          >
            <div class="child_w50">
              <label class="textType"
                ><span class="sTitle">標題</span>
                <input
                  type="text"
                  v-model="link.linkTitle_CN"
                  name="tagCN"
                  placeholder="標題"
                />
              </label>
              <label class="textType">
                <span class="sTitle">網址</span>
                <input type="text" v-model="link.link_CN" placeholder="網址" />
              </label>
              <label class="textType">
                <span class="sTitle">English</span>
                <input
                  type="text"
                  v-model="link.linkTitle_ENG"
                  placeholder="English"
                />
              </label>
              <label class="textType">
                <span class="sTitle">網址</span>
                <input type="text" v-model="link.link_ENG" placeholder="Link" />
              </label>
            </div>

            <div class="btnBox">
              <router-link
                to=""
                @click="linkDelete(index)"
                class="btn grayLight"
              >
                <SvgImg name="del"></SvgImg>
              </router-link>
            </div>
          </div>

          <div class="addList" @click="addLinkRow()">
            <a href="javascript:;">新增</a>
          </div>
        </div>

        <p class="rowLine" />
        <div class="col-lg-12">
          <span class="sTitle">上傳附件</span>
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
        @click="openPreview(1)"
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
        form="shareholderEdit"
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
        :to="{ name: 'ShareholderList' }"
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
.child_w50 {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  > * {
    width: calc((100% - 1rem) / 2);
  }
}
</style>
