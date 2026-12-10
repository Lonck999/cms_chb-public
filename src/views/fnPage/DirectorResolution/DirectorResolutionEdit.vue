<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useGeneralStore } from "@/stores/General.js";
import { useDirectorResolutionStore } from "@/stores/FnPage/DirectorResolution";
import { useReviewData } from "@/stores/Review";
import { useReVersionStore } from "@/stores/ReVersion";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import SvgImg from "@/components/Svg.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import { Draggable } from "@he-tree/vue";
import "@he-tree/vue/style/default.css";

const router = useRouter();
const route = useRoute();

const store_general = useGeneralStore();
const { generalYearRange, showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit, edit_actionBtnName } = store_general;

const store_directorResolution = useDirectorResolutionStore();
const { param_get, data_get, param_put } = storeToRefs(
  store_directorResolution
);
const {
  subTitleObject,
  getDirectorResolution,
  putDirectorResolution,
  intParamGet,
} = store_directorResolution;

const currentBackStageId = Number(route.params.id);

const show_previewLightbox = ref(false);
onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  param_get.value.DirectorResolutionBackStageId = currentBackStageId;
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await Promise.all([getDirectorResolution()]);
  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  Object.assign(param_put.value, data_get.value.info);
  sortID.value = param_put.value.directorResolutionContent.length + 1;
}

onUnmounted(async () => {
  intParamGet();
  intParamPostReview();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "DirectorResolution");
});

// -------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      title_CN: Yup.string().required("請輸入標題"),
    });
  }
});

// drag & drop -------
const sortID = ref(0);
const dragID = ref(0);
const sort = () => {
  dragID.value++;
};

const addSubtitle = () => {
  sortID.value++;
  param_put.value.directorResolutionContent.push({
    ...subTitleObject,
    sort: sortID.value,
  });

  dragID.value++;
};

const deleteSubtitle = (sortID) => {
  const targetIndex = param_put.value.directorResolutionContent.findIndex(
    (item) => item.sort === sortID
  );
  param_put.value.directorResolutionContent.splice(targetIndex, 1);
  dragID.value++;
};

// submit -------
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "save");

  if (reviewState.value) await postReviewDirectorResolution();
  else {
    const { data } = await putDirectorResolution();

    if (!data.status) {
      put_errorMessage.value = data.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    }
  }

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "DirectorResolutionList" });

  document.querySelector("body").classList.remove("play", "save");
};

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { postReviewDirectorResolution, intParamPostReview } = store_review;
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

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
const { reDirectorResolution } = store_reVersion;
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
  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewData", JSON.stringify(param_put.value));
};

const closeEvent = () => {
  show_previewLightbox.value = false;
  sessionStorage.removeItem("fromReviewSet");
};
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reDirectorResolution"
    :Fn_param1="currentBackStageId"
    nextRouteName="DirectorResolutionList"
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
            @click="openPreview(11)"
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
      id="directorResolutionEdit"
      name="directorResolutionEdit"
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
          :frontHasData="!!param_put.directorResolutionId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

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
                v-model="param_put.title_CN"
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
                v-model="param_put.title_ENG"
                placeholder="English"
              />
            </label>
          </div>
        </div>

        <div class="col-lg-12 ListArray">
          <label class="textType"><span class="sTitle">事項</span></label>
          <Draggable
            v-model="param_put.directorResolutionContent"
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
                    <textarea
                      class="fix"
                      v-model="node.content_CN"
                      :readonly="
                        param_put?.reviewStatus === 'Reviewing' ||
                        (isReview && !isSuperManager)
                      "
                    />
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
                    <textarea
                      class="fix"
                      v-model="node.content_ENG"
                      :readonly="
                        param_put?.reviewStatus === 'Reviewing' ||
                        (isReview && !isSuperManager)
                      "
                    />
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
                    class="btn grayLight n_pointer"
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
        @click="openPreview(11)"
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
        form="directorResolutionEdit"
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
        :to="{ name: 'DirectorResolutionList' }"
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
