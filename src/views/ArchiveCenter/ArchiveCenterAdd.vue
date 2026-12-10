<script setup>
import { ref, onMounted, onUnmounted, watchEffect } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useArchiveStore } from "@/stores/ArchiveCenter";
import { useGeneralStore } from "@/stores/General.js";
import { useFileStore } from "@/stores/File";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();

const store_general = useGeneralStore();
const {} = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit } = store_general;

const store_file = useFileStore();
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
const { param_post } = storeToRefs(store_archiveCenter);
const { postArchive, intParamPost } = store_archiveCenter;

onUnmounted(() => {
  intParamPost();

  intURL();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "ArchiveCenter");
});

// -------
const schema = Yup.object().shape({
  file: Yup.mixed()
    .test("fileType", file_typeErrMsg, (value) => {
      if (value) return file_supported.includes(value.name.split(".").at(-1));
      else return true;
    })
    .test("fileSize", file_sizeErrMsg, (value) => {
      if (value) return value.size <= file_sizeLimit;
      else return true;
    }),
});

// submit -------
const file_empty = ref(false);
const formSubmit = async (value) => {
  if (!param_post.value.fileName) return (file_empty.value = true);

  document.querySelector("body").classList.add("play", "add");

  const { data } = await postArchive();

  if (data.status) {
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "ArchiveCenterList" });
  document.querySelector("body").classList.remove("play", "add");
};

// lightbox -------
const showLightBox = ref(false);
const post_res = ref({});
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
      id="ArchiveAdd"
      name="ArchiveAdd"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <div class="col-lg-6">
          <FileUploadBox
            fieldName="file"
            :dataStore="param_post"
            :errorStatus="!!errors.file || file_empty"
            :fileSizeLimit="file_sizeLimit"
            :fileTypeMsg="file_typeMsg"
            @fileUpload="
              (event) =>
                Fn_fileUpload(
                  event,
                  param_post,
                  intParamPost,
                  () => (file_empty = false)
                )
            "
            @fileDelete="intParamPost()"
          >
            <template #boxTitle>
              <p class="sTitle mb-0d75rem">檔案上傳</p>
            </template>

            <template #errorMessage>
              <p class="errorMessage" v-show="errors.file">
                {{ errors.file }}
              </p>
              <p class="errorMessage" v-show="file_empty">請上傳檔案</p>
            </template>
          </FileUploadBox>
        </div>

        <div class="col-lg-6">
          <span class="sTitle">備註</span>
          <label for="">
            <textarea class="remark" v-model="param_post.remark"> </textarea>
          </label>
        </div>
      </div>
    </Form>

    <div class="btnBox editBtn">
      <button
        form="ArchiveAdd"
        type="submit"
        title="新增"
        class="btn green save"
      >
        <SvgImg name="upload"></SvgImg>新增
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
</template>

<style lang="scss" scoped src="@/assets/style/searchBox.scss"></style>
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped>
.remark {
  background: unset;
}
</style>
