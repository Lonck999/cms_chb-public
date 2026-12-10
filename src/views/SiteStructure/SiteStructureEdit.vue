<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { storeToRefs } from "pinia";
import { useCloned } from "@vueuse/core";

import { useStructure } from "@/stores/Structure";
import { useCommonData } from "@/stores/common";
import { useReviewData } from "@/stores/Review";
import { useGeneralStore } from "@/stores/General.js";
import { Base64 } from "@/assets/Javascript/index.js";
import { useFileStore } from "@/stores/File";
import { useReVersionStore } from "@/stores/ReVersion";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import SvgImg from "@/components/Svg.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import LightBox from "@/components/LightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();
const route = useRoute();

const store_structure = useStructure();
const { param_get, param_put, data_get } = storeToRefs(store_structure);
const { getUnit, putUnit, intParamGet, upload_standard } = store_structure;

const store_common = useCommonData();
const { dropdown_unit } = storeToRefs(store_common);
const { getDropdownUnit } = store_common;

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit, edit_actionBtnName } = store_general;

const store_file = useFileStore();
const { primaryKey } = storeToRefs(store_file);
const {
  file_dataStandard,
  img_sizeErrMsg,
  img_sizeLimit,
  img_supported,
  img_typeErrMsg,
  img_typeMsg,
  intPrimaryKey,
  postFileDelete,
  postFileUpload,
} = store_file;

const currentBackStageId = Number(route.params.id);

onMounted(async () => {
  document.querySelector("body").classList.add("play", "add");
  param_get.value.unitBackStageId = currentBackStageId;
  param_get.value.unitParentId = null;

  await Promise.all([getDropdownUnit(), getUnit()]).then(() => {
    dataTrans();
    dropdownInitial();
  });

  document.querySelector("body").classList.remove("play", "add");
});

const files = ["unitImageFile", "unitSmallImageFile"];
function dataTrans() {
  if (!data_get.value?.info) return;
  Object.keys(data_get.value.info).forEach((item) => {
    if (files.includes(item)) return fileTrans(item);
    param_put.value[item] = data_get.value.info[item];
  });
}

function fileTrans(key) {
  const source = data_get.value.info[key];
  if (!source?.fileName) return;

  const file_store = file_box.value[key];
  Object.keys(file_store).forEach((item) => {
    if (source[item]) file_store[item] = source[item];
  });
  file_store.fileType = file_store.fileName.split(".").at(-1);

  delete param_put.value[key];
}

onUnmounted(() => {
  intParamGet();
  intParamPostReview();
  intPrimaryKey();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "SiteStructure");
});

const lvDropdown = ref([]);
const currentParentId = ref(0);
function dropdownInitial() {
  if (!dropdown_unit.value?.infos) return;
  const unitParentId = param_put.value.unitParentId;
  const unitId = param_put.value.unitId;
  currentParentId.value = unitParentId;

  const lvZ = dropdown_unit.value.infos.filter(
    (item) => item.parentId === unitParentId && item.value !== unitId
  );

  lvDropdown.value.unshift({
    data: lvZ,
    current: 0,
  });

  findDropdownPapa(unitParentId);
  // 只有兩層 -------
  lvDropdown.value.splice(2);
}
// Recursion
function findDropdownPapa(parentId) {
  if (!parentId) return;

  const papa = dropdown_unit.value.infos.find(
    (item) => item.value === parentId
  );

  const lvY = dropdown_unit.value.infos.filter(
    (item) => item.parentId === papa.parentId
  );

  lvDropdown.value.unshift({
    data: lvY,
    current: papa.value,
  });

  findDropdownPapa(papa.parentId);
}

const lvChange = async (unitId, index) => {
  const selectedId = Number(unitId);
  lvDropdown.value.splice(index + 1);

  if (!selectedId) {
    index === 0
      ? (currentParentId.value = 0)
      : (currentParentId.value = lvDropdown.value[index - 1].current);
  } else {
    currentParentId.value = selectedId;

    // add child dropdown
    const child = dropdown_unit.value.infos.filter(
      (item) => item.parentId === selectedId
    );
    if (!!child.length) lvDropdown.value.push({ data: child, current: 0 });
  }
};

// ----------------------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      unitName: Yup.string().required("請填入單元名稱"),
      unitImageFile: Yup.mixed()
        .test("imgType", img_typeErrMsg, (value) => {
          if (value)
            return img_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("imgSize", img_sizeErrMsg, (value) => {
          if (value) return value.size <= img_sizeLimit;
          else return true;
        }),
      unitSmallImageFile: Yup.mixed()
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

const file_box = ref({
  unitImageFile: { ...file_dataStandard },
  unitSmallImageFile: { ...file_dataStandard },
});

// img upload -------
const imgUpload = async (event, key) => {
  const file = event?.target?.files?.[0];
  if (file?.size > img_sizeLimit) return imgDelete(key);
  if (!img_supported.includes(file?.name.split(".").at(-1))) imgDelete(key);

  const previewUrl = await Base64(file); // key point
  file_box.value[key].filePath = previewUrl;
  file_box.value[key].fileName = file.name;
  file_box.value[key].fileId = 0;
  file_box.value[key].fileType = file.name.split(".").at(-1);
  file_box.value[key].fileBase64String = await Base64(event.target.files[0]);

  event.target.value = null;
};

const imgDelete = (key) => {
  file_box.value[key] = { fileId: 0 };
};

// submit -------
const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");
  if (reviewState.value) await postReviewUnit();
  else {
    param_put.value.unitParentId = currentParentId.value;
    const { data } = await putUnit();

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
    : router.push({ name: "SiteStructureList" });

  document.querySelector("body").classList.remove("play", "add");
};

function fileSubmit() {
  fileCheck("unitImageFile");
  fileCheck("unitSmallImageFile");
}

function fileCheck(key) {
  const item = file_box.value[key];

  if (item.fileId !== 0) return;
  if (item.fileName) {
    const param = {
      ...item,
      ...upload_standard[key],
      primaryKey: primaryKey.value,
    };
    promises.value.push(postFileUpload(param));
  } else {
    const param = {
      ...upload_standard[key],
      fileId: [data_get.value.info[key].fileId],
      primaryKey: primaryKey.value,
    };

    promises.value.push(postFileDelete(param));
  }
}

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// review -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

const store_review = useReviewData();
const { postReviewUnit, intParamPostReview } = store_review;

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
const { reUnit } = store_reVersion;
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

const openPreview = (i) => {
  localStorage.removeItem("lvData");
  localStorage.removeItem("previewData");
  localStorage.removeItem("previewFileData");
  localStorage.setItem("lvData", JSON.stringify(lvDropdown.value));
  localStorage.setItem("previewData", JSON.stringify(param_put.value));
  localStorage.setItem("previewFileData", JSON.stringify(file_box.value));
};
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reUnit"
    :Fn_param1="currentBackStageId"
    nextRouteName="SiteStructureList"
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

  <!-- <div v-if="data_get.status" class="Card" :class="{ noEdit: reviewState }"> -->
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
      id="unitEdit"
      name="unitEdit"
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
          :frontHasData="!!param_put.unitId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-6 d-flex flex-column gap-1rem">
          <template v-for="(lv, index) in lvDropdown" :key="lv">
            <div class="selectBox">
              <span class="sTitle">第{{ index + 1 }}層單元</span>
              <label>
                <select
                  v-model="lv.current"
                  @change="lvChange($event.target.value, index)"
                >
                  <option :value="0">本層</option>
                  <option
                    v-for="item in lv.data"
                    :key="item.value"
                    :value="item.value"
                  >
                    {{ item.text_CN }}
                  </option>
                </select>
                <b><SvgImg name="rightArrow"></SvgImg></b>
              </label>
            </div>
          </template>
        </div>

        <div class="col-lg-6 d-flex flex-column gap-1rem">
          <label class="textType" :class="{ errorType: errors.unitName }">
            <span class="sTitle">單元名稱*</span>
            <Field
              type="text"
              name="unitName"
              placeholder="必填"
              v-model="param_put.unitName_CN"
            />
            <p class="errorMessage" v-if="errors.unitName">
              {{ errors.unitName }}
            </p>
          </label>
          <label class="textType">
            <span class="sTitle">單元英文名稱</span>
            <input
              type="text"
              name="unitName_eng"
              placeholder="English"
              v-model="param_put.unitName_ENG"
            />
          </label>
        </div>

        <div class="col-lg-6">
          <div class="imgUpBox plural">
            <span class="sTitle">單元形象圖</span>
            <label class="imgUp">
              <div
                :class="{
                  error: errors.unitImageFile,
                  show_img_preview: file_box.unitImageFile.filePath,
                }"
              >
                <Field
                  type="file"
                  name="unitImageFile"
                  @change="imgUpload($event, 'unitImageFile')"
                  accept="image/jpg, image/jpeg, image/png, image/gif"
                />
                <p v-if="!file_box.unitImageFile.filePath">
                  <span>選取檔案上傳</span>
                  <span>點擊瀏覽您的檔案</span>
                </p>
                <img
                  v-else
                  :src="file_box.unitImageFile.filePath"
                  alt="upload preview"
                />
              </div>
              <p v-if="file_box.unitImageFile.filePath" class="remind">
                {{ file_box.unitImageFile.fileName }}
              </p>
              <p class="remind">
                建議尺寸 : 1903 x 319，檔案大小限制
                {{ img_sizeLimit / 1024 / 1024 }}Mb，限{{ img_typeMsg }}
                <br />
                沒上傳圖片會使用預設圖代替
              </p>
              <p class="errorMessage" v-if="errors.unitImageFile">
                {{ errors.unitImageFile }}
              </p>
            </label>
            <div v-show="file_box.unitImageFile.filePath" class="btnBox">
              <a
                href="javascript:;"
                class="btn redLight"
                @click="imgDelete('unitImageFile')"
              >
                <SvgImg name="del"></SvgImg>刪除
              </a>
            </div>
          </div>
        </div>

        <!-- Only 公司治理、投資人關係  UnitId Fixed-->
        <template v-if="currentParentId === 10 || currentParentId === 4">
          <div class="col-lg-6">
            <div class="imgUpBox plural">
              <span class="sTitle">列表縮圖</span>
              <label class="imgUp">
                <div
                  :class="{
                    error: errors.unitSmallImageFile,
                    show_img_preview: file_box.unitSmallImageFile.filePath,
                  }"
                >
                  <Field
                    type="file"
                    name="unitSmallImageFile"
                    @change="imgUpload($event, 'unitSmallImageFile')"
                    accept="image/jpg, image/jpeg, image/png, image/gif"
                  />
                  <p v-if="!file_box.unitSmallImageFile.filePath">
                    <span>選取檔案上傳</span>
                    <span>點擊瀏覽您的檔案</span>
                  </p>

                  <img
                    v-else
                    :src="file_box.unitSmallImageFile.filePath"
                    alt="upload preview"
                  />
                </div>
                <p v-if="file_box.unitSmallImageFile.filePath" class="remind">
                  {{ file_box.unitSmallImageFile.fileName }}
                </p>

                <p class="remind">
                  檔案大小限制
                  {{ img_sizeLimit / 1024 / 1024 }}Mb，限{{ img_typeMsg }}
                  <br />
                  沒上傳圖片會使用預設圖代替
                </p>

                <p class="errorMessage" v-if="errors.unitSmallImageFile">
                  {{ errors.unitSmallImageFile }}
                </p>
              </label>
              <div v-show="file_box.unitSmallImageFile.filePath" class="btnBox">
                <a
                  href="javascript:;"
                  class="btn redLight"
                  @click="imgDelete('unitSmallImageFile')"
                >
                  <SvgImg name="del"></SvgImg>刪除
                </a>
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
      <button
        v-if="editReviewFailed && reVerPermission"
        title="恢復成線上版"
        class="btn blueLight"
        @click="showConfirmLightBox = true"
      >
        <SvgImg name="return"></SvgImg>恢復成線上版
      </button>

      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewSiteStructure' }"
        target="_blank"
        @click="openPreview()"
      >
        <SvgImg name="search"></SvgImg>
        預覽
      </router-link>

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
        form="unitEdit"
      >
        <SvgImg name="upload" />
        {{
          edit_actionBtnName(
            reviewState,
            param_put.reviewStatus,
            isSuperManager
          )
        }}
      </button>

      <router-link
        :to="{ name: 'SiteStructureList' }"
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
