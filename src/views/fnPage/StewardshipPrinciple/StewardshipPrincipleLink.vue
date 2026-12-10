<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useFileStore } from "@/stores/File";
import { useGeneralStore } from "@/stores/General.js";
import { useReVersionStore } from "@/stores/ReVersion";
import { useReviewData } from "@/stores/Review";
import { useStewardshipPrinciple } from "@/stores/FnPage/StewardshipPrinciple";
import { useStewardshipPrincipleLink } from "@/stores/FnPage/StewardshipPrincipleLink";
import { useWebContent } from "@/stores/WebContent";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import SvgImg from "@/components/Svg.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import LightBox from "@/components/LightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();
const route = useRoute();

const store_general = useGeneralStore();
const { generalYearRange, showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit, edit_actionBtnName } = store_general;

const store_content = useWebContent();
const { dropdown_m_link } = store_content;

const store_link = useStewardshipPrincipleLink();
const { param_put, data_get } = storeToRefs(store_link);
const { getStewardshipPrincipleLink, putStewardshipPrincipleLink } = store_link;

const currentBackStageId = Number(route.params.id);

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");

  await getStewardshipPrincipleLink();
  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  param_put.value = JSON.parse(JSON.stringify(data_get.value.info));
}

onUnmounted(async () => {
  intParamPostReview();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "StewardshipPrinciple");
});

// -------
const link_standard = {
  linkType: 1,
  linkTitle_CN: "",
  linkTitle_ENG: "",
  link_CN: "",
  link_ENG: "",
  sort: null,
};

const addLinkRow = () => {
  param_put.value.stewardshipPrincipleLinkData.push({
    ...link_standard,
    sort: param_put.value.stewardshipPrincipleLinkData.length + 1,
  });
};

const linkDelete = (index) => {
  param_put.value.stewardshipPrincipleLinkData.splice(index, 1);
};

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

// submit -------
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  if (reviewState.value) {
    param_postReview.value.reviewList[0].reviewBackStageId = 0;
    const res_review = await postReviewStewardshipPrincipleLink();
  } else {
    sortCheck();
    const { data } = await putStewardshipPrincipleLink();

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
    : router.push({ name: "StewardshipPrincipleList" });

  document.querySelector("body").classList.remove("play", "add");
};

function sortCheck() {
  param_put.value.stewardshipPrincipleLinkData.forEach(
    (item, index) => (item.sort = index + 1)
  );
}

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { param_postReview } = storeToRefs(store_review);
const { postReviewStewardshipPrincipleLink, intParamPostReview } = store_review;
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
const { reStewardshipPrincipleLink } = store_reVersion;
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
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reStewardshipPrincipleLink"
    nextRouteName="StewardshipPrincipleList"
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
      id="stewardshipPrincipleLink"
      name="stewardshipPrincipleLink"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <CalloutReviewEdit
          class="col-lg-12 statusDisplay"
          :frontHasData="!!param_put.stewardshipPrincipleLinkId"
          :isReview="isReview"
          :reviewInfo="param_put"
        />

        <div class="col-lg-12 ListArray">
          <label class="textType"><span class="sTitle">超連結</span></label>

          <div
            v-for="(link, index) in param_put.stewardshipPrincipleLinkData"
            :key="link.sort"
            class="laminate flexDel"
          >
            <div class="child_w50">
              <div class="selectBox">
                <span class="ssTitle">樣式</span>
                <label>
                  <select v-model="link.linkType">
                    <option
                      v-for="item in dropdown_m_link"
                      :key="item"
                      :value="item.value"
                    >
                      <!-- {{ item.value }} -->
                      {{ item.name }}
                      <span class="selectNull">{{ item.info }}</span>
                    </option>
                  </select>
                  <b><SvgImg name="rightArrow"></SvgImg></b>
                </label>
              </div>
              <br />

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
        form="stewardshipPrincipleLink"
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
        :to="{ name: 'StewardshipPrincipleList' }"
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
.child_w50 {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  > * {
    width: calc((100% - 1rem) / 2);
  }
}
</style>
