<script setup>
import { ref, computed, onMounted, onUnmounted, watchEffect } from "vue";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { storeToRefs } from "pinia";
import { useStructure } from "@/stores/Structure";
import { useCommonData } from "@/stores/common";
import { useGeneralStore } from "@/stores/General.js";
import { useFileStore } from "@/stores/File";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";

import { Base64 } from "@/assets/Javascript/index.js";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();

const store_common = useCommonData();
const { dropdown_unit } = storeToRefs(store_common);
const { getDropdownUnit } = store_common;

const store_general = useGeneralStore();
const { leaveSettingPage, onInvalidSubmit } = store_general;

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
  postFileUpload,
} = store_file;

const store_structure = useStructure();
const { param_post } = storeToRefs(store_structure);
const { postUnit, intParamPost, upload_standard } = store_structure;

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  await getDropdownUnit();
  dropdownInitial();
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamPost();
  intPrimaryKey();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "SiteStructure");
});

// level dropdown
const lvDropdown = ref([]);
function dropdownInitial() {
  const lv1 = dropdown_unit.value.infos.filter((item) => item.parentId === 0);
  lvDropdown.value.push({ data: lv1, current: 0 });
}

const lvChange = async (unitId, index) => {
  const selectedId = Number(unitId);
  lvDropdown.value.splice(index + 1);

  if (!selectedId) {
    index === 0
      ? (param_post.value.unitParentId = 0)
      : (param_post.value.unitParentId = lvDropdown.value[index - 1].current);
  } else {
    param_post.value.unitParentId = selectedId;

    // add child dropdown
    const child = dropdown_unit.value.infos.filter(
      (item) => item.parentId === selectedId
    );
    if (!!child.length) lvDropdown.value.push({ data: child, current: 0 });
  }
};

// ----------------------
const schema = Yup.object().shape({
  unitName: Yup.string().required("請填入單元名稱"),
  // unitName_eng: Yup.string().required("請填入單元名稱"),
  unitImageFile: Yup.mixed()
    .test("imgType", img_typeErrMsg, (value) => {
      if (value) return img_supported.includes(value.name.split(".").at(-1));
      else return true;
    })
    .test("imgSize", img_sizeErrMsg, (value) => {
      if (value) return value.size <= img_sizeLimit;
      else return true;
    }),
  unitSmallImageFile: Yup.mixed()
    .test("imgType", img_typeErrMsg, (value) => {
      if (value) return img_supported.includes(value.name.split(".").at(-1));
      else return true;
    })
    .test("imgSize", img_sizeErrMsg, (value) => {
      if (value) return value.size <= img_sizeLimit;
      else return true;
    }),
});

// img upload -------
const file_box = ref({
  unitImageFile: { ...file_dataStandard },
  unitSmallImageFile: { ...file_dataStandard },
});

// img upload preview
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

  const { data } = await postUnit();

  if (data.status) {
    fileSubmit();
    if (promises.value.length) await Promise.all(promises.value);
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "SiteStructureList" });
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
  }
}

// lightbox -------
const showLightBox = ref(false);
const post_res = ref({});

const openPreview = (i) => {
  localStorage.removeItem("lvData");
  localStorage.removeItem("previewData");
  localStorage.removeItem("previewFileData");
  localStorage.setItem("lvData", JSON.stringify(lvDropdown.value));
  localStorage.setItem("previewData", JSON.stringify(param_post.value));
  localStorage.setItem("previewFileData", JSON.stringify(file_box.value));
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
      id="unitAdd"
      name="unitAdd"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      @keydown.enter.prevent=""
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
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
              v-model="param_post.unitName_CN"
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
              v-model="param_post.unitName_ENG"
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
        <template
          v-if="param_post.unitParentId === 10 || param_post.unitParentId === 4"
        >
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
      </div>
    </Form>

    <div class="btnBox editBtn">
      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewSiteStructure' }"
        target="_blank"
        @click="openPreview()"
      >
        <SvgImg name="search"></SvgImg>
        預覽
      </router-link>
      <button type="submit" form="unitAdd" title="新增" class="btn green save">
        <SvgImg name="upload"></SvgImg>新增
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
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
