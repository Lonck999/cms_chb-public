<script setup>
import { ref, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useGeneralStore } from "@/stores/General.js";
import { useDirectorResolutionStore } from "@/stores/FnPage/DirectorResolution";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";
import { Draggable } from "@he-tree/vue";
import "@he-tree/vue/style/default.css";

const router = useRouter();

const store_general = useGeneralStore();
const { generalYearRange } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit } = store_general;

const store_directorResolution = useDirectorResolutionStore();
const { param_post } = storeToRefs(store_directorResolution);
const { subTitleObject, postDirectorResolution, intParamPost } =
  store_directorResolution;

onUnmounted(() => {
  intParamPost();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "DirectorResolution");
});

// preset value for empty -------
const curYear = dayjs().year();
param_post.value.year = curYear;

const schema = Yup.object().shape({
  title_CN: Yup.string().required("請輸入標題"),
});

// drag & drop -------
const sortID = ref(0);
const dragID = ref(0);
const sort = (a, b, c, d) => {
  dragID.value++;
};

const addSubtitle = () => {
  sortID.value++;
  param_post.value.directorResolutionContent.push({
    ...subTitleObject,
    sort: sortID.value,
  });

  dragID.value++;
};

const deleteSubtitle = (sortID) => {
  const targetIndex = param_post.value.directorResolutionContent.findIndex(
    (item) => item.sort === sortID
  );
  param_post.value.directorResolutionContent.splice(targetIndex, 1);
  dragID.value++;
};
// lightbox -------
const showLightBox = ref(false);
const post_res = ref({});

// submit -------
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");
  const { data } = await postDirectorResolution();
  if (!data.status) {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "DirectorResolutionList" });
  document.querySelector("body").classList.remove("play", "add");
};

// preview -------
const openPreview = (i) => {
  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_post.value));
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
      id="directorResolutionAdd"
      name="directorResolutionAdd"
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
          <label class="textType"><span class="sTitle">標題</span></label>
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
            <label class="textType col-lg-12">
              <span class="sTitle">Title</span>
              <input
                type="text"
                v-model="param_post.title_ENG"
                placeholder="English"
              />
            </label>
          </div>
        </div>

        <div class="col-lg-12 ListArray">
          <label class="textType"><span class="sTitle">事項</span></label>
          <Draggable
            v-model="param_post.directorResolutionContent"
            :maxLevel="1"
            :watermark="false"
            :key="dragID"
            @change="sort()"
          >
            <template v-slot="{ node }">
              <div class="laminate flexDel">
                <div class="drawer">
                  <label class="textType"
                    ><span class="sTitle">副標題</span>
                    <input
                      type="text"
                      v-model="node.subTitle_CN"
                      name="tagCN"
                      placeholder="必填"
                    />
                  </label>
                  <label
                    ><span class="sTitle">內容</span>
                    <textarea class="fix" v-model="node.content_CN" />
                  </label>
                </div>
                <div class="drawer">
                  <label class="textType"
                    ><span class="sTitle">Subtitle</span>
                    <input
                      type="text"
                      v-model="node.subTitle_ENG"
                      placeholder="English"
                    />
                  </label>
                  <label
                    ><span class="sTitle">&ensp;</span>
                    <textarea class="fix" v-model="node.content_ENG" />
                  </label>
                </div>
                <div class="btnBox column jcsb pd0">
                  <a
                    href="javascript:;"
                    class="draggableBtn"
                    title="拖曳更改排序"
                  >
                    <SvgImg name="drag"></SvgImg>
                  </a>
                  <b></b>
                  <a
                    href="javascript:;"
                    title="刪除"
                    class="btn grayLight"
                    @click="deleteSubtitle(node.sort)"
                  >
                    <SvgImg name="del"></SvgImg>
                  </a>
                </div>
              </div>
            </template>
          </Draggable>

          <div class="addList">
            <a href="javascript:;" @click="addSubtitle()">新增</a>
          </div>
        </div>
      </div>
    </Form>

    <div class="btnBox editBtn">
      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewFnPage' }"
        target="_blank"
        @click="openPreview(11)"
      >
        <SvgImg name="search"></SvgImg>預覽
      </router-link>
      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="directorResolutionAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
      </button>

      <router-link
        :to="{ name: 'DirectorResolutionList' }"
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
