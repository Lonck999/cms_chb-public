<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useSocialMediaStore } from "@/stores/FnPage/SocialMedia.js";
import { useGeneralStore } from "@/stores/General";
import { useCommonData } from "@/stores/common";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";

const router = useRouter();

const store_socialMedia = useSocialMediaStore();
const { param_post } = storeToRefs(store_socialMedia);
const { postSocialMedia, intParamPost } = store_socialMedia;

const store_general = useGeneralStore();
const { leaveSettingPage, dateFormat, dateTrans, onInvalidSubmit } =
  store_general;

const store_common = useCommonData();
const { dropdown_socialMediaType } = storeToRefs(store_common);
const { getSocialMediaType } = store_common;

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");

  await getSocialMediaType();

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamPost();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "SocialMedia");
});

// -------
const schema = Yup.object().shape({
  title_CN: Yup.string().required("請輸入標題"),
  link: Yup.string().required("請輸入連結"),
});

// submit -------
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  if (param_post.value.date)
    param_post.value.date = dateTrans(param_post.value.date);

  const { data } = await postSocialMedia();

  if (!data.status) {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "SocialMediaList" });
  document.querySelector("body").classList.remove("play", "add");
};

// lightbox -------
const showLightBox = ref(false);
const post_res = ref({});

// preview -------
const openPreview = (i) => {
  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.removeItem("previewDataType");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_post.value));
  localStorage.setItem(
    "previewDataType",
    JSON.stringify(
      dropdown_socialMediaType.value.find(
        (item) => item.value === param_post.value.socialMediaTypeId
      )
    )
  );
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
      id="socialMediaAdd"
      name="socialMediaAdd"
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
            <span class="sTitle">分類</span>
            <label>
              <!-- <select v-model="param_post?.category"> -->
              <select v-model="param_post.socialMediaTypeId">
                <option
                  v-for="category in dropdown_socialMediaType"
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
          <label class="textType"><span class="sTitle">標題*</span></label>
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
              <p v-show="errors.title_CN" class="errorMessage">
                {{ errors.title_CN }}
              </p>
            </label>

            <label class="textType col-lg-12">
              <span class="sTitle">English</span>
              <input
                type="text"
                v-model="param_post.title_ENG"
                placeholder="English"
            /></label>
          </div>
        </div>

        <div class="col-lg-6">
          <span class="sTitle">外部連結*</span>
          <label class="textType col-lg-12" :class="{ errorType: errors.link }">
            <Field
              type="text"
              name="link"
              v-model="param_post.link"
              placeholder="必填"
            />
            <p v-show="errors.link" class="errorMessage">
              {{ errors.link }}
            </p>
          </label>
        </div>

        <div class="col-lg-6">
          <div class="textType">
            <span class="sTitle">日期</span>
            <div class="timeType">
              <Datepicker
                v-model="param_post.date"
                class="date_picker_fit"
                :enableTimePicker="false"
                :clearable="false"
                :format="dateFormat"
                autoApply
                hideOffsetDates
                placeholder="日期"
              />
            </div>
          </div>
        </div>
      </div>
    </Form>

    <div class="btnBox editBtn">
      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewFnPage' }"
        target="_blank"
        @click="openPreview(18)"
      >
        <SvgImg name="search"></SvgImg>預覽
      </router-link>
      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="socialMediaAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
      </button>

      <router-link
        :to="{ name: 'SocialMediaList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
