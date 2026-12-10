<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useCategoryStore } from "@/stores/FnPage/Category";
import { useFileStore } from "@/stores/File";
import { useGeneralStore } from "@/stores/General.js";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();

const props = defineProps({
  ParameterType: String,
  routeHead: String,
});

const store_general = useGeneralStore();
const {} = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit } = store_general;

const store_category = useCategoryStore();
const { param_post } = storeToRefs(store_category);
const { postCategory, intParamPost } = store_category;

const colorFnDisplay = ref(true);
switch (props.routeHead) {
  case "CompanyFormType":
  case "CompanyRuleType":
    colorFnDisplay.value = false;
    break;

  default:
    break;
}
onMounted(async () => {});

onUnmounted(() => {
  intParamPost();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, props.routeHead);
});

// form rules -------
const schema = Yup.object().shape({
  parameterName_CN: Yup.string().required("請輸入分類名稱"),
});

// lightbox -------
const showLightBox = ref(false);
const post_res = ref({});

// submit -------
// const promises = ref([]);
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");
  param_post.value.parameterType = props.ParameterType;

  const { data } = await postCategory();

  if (data.status) {
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: `${props.routeHead}List` });
  document.querySelector("body").classList.remove("play", "add");
};

// color -------
const colorPick = (event) => {
  const target = event.target.value;
  param_post.value.colorCode = target;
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
      id="categoryAdd"
      name="categoryAdd"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      @keydown.enter.prevent=""
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">分類名稱</span></label>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.parameterName_CN }"
            >
              <span class="sTitle">繁中*</span>
              <Field
                type="text"
                name="parameterName_CN"
                v-model="param_post.parameterName_CN"
                placeholder="分類名稱"
              />
              <p class="errorMessage" v-show="errors.parameterName_CN">
                {{ errors.parameterName_CN }}
              </p>
            </label>

            <label class="textType col-lg-12">
              <span class="sTitle">English</span>
              <input
                type="text"
                placeholder="category name"
                v-model="param_post.parameterName_ENG"
              />
            </label>
          </div>
        </div>

        <div v-if="colorFnDisplay" class="col-lg-6">
          <p class="sTitle mb-0d75rem">分類顏色</p>

          <label
            class="colorPicker mb-0d75rem"
            :style="{ backgroundColor: param_post.colorCode }"
          >
            <input type="color" name="color" @input="colorPick($event)" />
          </label>

          <label class="textType col-lg-12 mb-0d25rem">
            <input
              type="text"
              v-model="param_post.colorCode"
              placeholder="分類顏色"
            />
          </label>

          <p class="remind">請填入 HEX 色碼</p>
        </div>
      </div>
    </Form>

    <div class="btnBox editBtn">
      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="categoryAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
      </button>

      <router-link
        :to="{ name: `${routeHead}List` }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back" />返回列表
      </router-link>
    </div>
  </div>
</template>

<!-- <style lang="scss" scoped src="@/assets/style/searchBox.scss"></style> -->
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
