<script setup>
import { ref, computed, onMounted, onUnmounted, shallowRef } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import FileUploadBoxSmall from "@/components/upload/FileUploadBoxSmall.vue";

import { useShareholderStore } from "@/stores/FnPage/Shareholder";
import { useGeneralStore } from "@/stores/General.js";
import { useFileStore } from "@/stores/File";
import { useCommonData } from "@/stores/common";
import { usePreview } from "@/stores/Preview";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";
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

const router = useRouter();

const store_general = useGeneralStore();
const { generalYearRange } = storeToRefs(store_general);
const { dateFormat, timeFormat, dateTrans, timeTrans, leaveSettingPage, onInvalidSubmit } =
  store_general;

const store_file = useFileStore();
const { primaryKey } = storeToRefs(store_file);
const {
  file_sizeErrMsg,
  file_sizeLimit,
  file_supported,
  file_typeErrMsg,
  file_typeMsg,
  intPrimaryKey,
  postFileUpload,
} = store_file;

const store_common = useCommonData();
const { dropdown_shareholderType } = storeToRefs(store_common);
const { getDropdownShareholderType } = store_common;

const store_shareholder = useShareholderStore();
const { param_post } = storeToRefs(store_shareholder);
const { intParamPost, postShareholder } = store_shareholder;

// preset value for empty -------
const curYear = dayjs().year();
const time = ref()
param_post.value.year = curYear;

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  await getDropdownShareholderType();

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamPost();
  intPrimaryKey();
  intURLList();
  await deleteFile();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "Shareholder");
});

// -----------------------------------
const schema = null;
// const schema = Yup.object().shape({
//   date: Yup.mixed().test(
//     "time_required",
//     "此為必填欄位",
//     (value) => !!param_post.value.date
//   ),
//   time: Yup.mixed().test(
//     "time_required",
//     "此為必填欄位",
//     (value) => !!param_post.value.time
//   ),
//   lastTransferDate: Yup.mixed().test(
//     "time_required",
//     "此為必填欄位",
//     (value) => !!param_post.value.lastTransferDate
//   ),
//   venue_CN: Yup.string().required("此為必填欄位"),
//   location_CN: Yup.string().required("此為必填欄位"),
// });

// links -------
const link_standard = {
  linkTitle_CN: "",
  linkTitle_ENG: "",
  link_CN: "",
  link_ENG: "",
  sort: null,
};

const addLinkRow = () => {
  param_post.value.shareholderLinksBackStage.push({
    ...link_standard,
    sort: param_post.value.shareholderLinksBackStage.length + 1,
  });
};

const linkDelete = (index) => {
  param_post.value.shareholderLinksBackStage.splice(index, 1);
};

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

// lightbox -------
const showLightBox = ref(false);
const post_res = ref({});

// submit -------
const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");
  param_post.value.date = dateTrans(param_post.value.date);

  const { data } = await postShareholder();

  if (data.status) {
    if (file_box.value?.length) fileSubmit();
    if (promises.value.length) await Promise.all(promises.value);
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "ShareholderList" });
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
      promises.value.push(postFileUpload(param));
    }
  }
}

// preview -------
const store_preview = usePreview();
const { postTemporaryTtorageData, previewId } = storeToRefs(store_preview);
const { postTemporaryTtorage, deleteTemporaryTtorage } = store_preview;
const openPreview = async (i) => {
  if (time.value) {
    param_post.value.time = timeTrans(time.value);
  }

  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.removeItem("previewBackStageId");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_post.value));
  // localStorage.setItem("previewBackStageId", currentBackStageId);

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
      id="shareholderAdd"
      name="shareholderAdd"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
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
                    v-model="param_post.shareholderNameType"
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
          <div class="textType" :class="{ errorType: errors.date }">
            <span class="sTitle">日期</span>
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
        <div class="col-lg-6">
          <label class="textType" :class="{ errorType: errors.date }">
            <span class="sTitle">時間</span>
            <div class="timeType">
              <Field type="time" name="time" v-slot="{ field }">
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
                v-model="param_post.venue_CN"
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
                v-model="param_post.venue_ENG"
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
                v-model="param_post.location_CN"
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
                v-model="param_post.location_ENG"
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
                v-model="param_post.meetingLinkTitle_CN"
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
                v-model="param_post.meetingLinkTitle_ENG"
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
                v-model="param_post.meetingLink"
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
                  v-model="param_post.lastTransferDate"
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
                v-model="param_post.isDirectorReelection"
                :class="{ selectNull: param_post.isDirectorReelection == null }"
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
              <textarea v-model="param_post.votingMethod_CN"></textarea>
            </label>
            <label class="col-lg-12">
              <span class="sTitle">English</span>
              <textarea v-model="param_post.votingMethod_ENG"></textarea>
            </label>
          </div>
        </div>

        <p class="rowLine" />
        <div class="col-lg-12 ListArray">
          <label class="textType"><span class="sTitle">超連結</span></label>
          <div
            v-for="(link, index) in param_post.shareholderLinksBackStage"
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

                  <p class="errorMessage" v-show="item.file_ENG.errMsg">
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
      <a href="javascript:;" class="btn yellow" @click="openPreview(1)">
        <SvgImg name="search"></SvgImg> 預覽</a
      >

      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="shareholderAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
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
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped>
// -----
.child_w50 {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  > * {
    width: calc((100% - 1rem) / 2);
  }
}

.test {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100px;
  border: 1px solid red;
}
</style>
