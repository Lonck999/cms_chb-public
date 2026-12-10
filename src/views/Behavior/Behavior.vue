<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useCalendar } from "@/stores/FnPage/Calendar";
import { useReviewData } from "@/stores/Review";
import { useGeneralStore } from "@/stores/General.js";
import { useReVersionStore } from "@/stores/ReVersion";
import { useBehaviorStore } from "@/stores/Behavior";

import SvgImg from "@/components/Svg.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import dayjs from "dayjs";

const route = useRoute();
const router = useRouter();

const store_common = useCommonData();
const { dropdown_calendarType } = storeToRefs(store_common);
const { getCalendarType } = store_common;

// const store_calendar = useCalendar();
// const { param_get, data_get, param_put } = storeToRefs(store_calendar);
// const { getCalendar, putCalendar, intParamGet } = store_calendar;

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const {
  dateFormat,
  dateTrans,
  leaveSettingPage,
  onInvalidSubmit,
  edit_actionBtnName,
} = store_general;

const store_behavior = useBehaviorStore();
const { param_get, data_get, dropdown_behaviorType } =
  storeToRefs(store_behavior);
const { getBehavior, getBehaviorType, intParamGet } = store_behavior;

const currentBackStageId = Number(route.params.id);

const data_behaviorContent = ref();

onMounted(async () => {
  param_get.value.BehaviorLogId = currentBackStageId;

  document.querySelector("body").classList.add("play", "add");

  await Promise.all([getBehavior()]);
  dataTrans();

  document.querySelector("body").classList.remove("play", "add");
});

function dataTrans() {
  if (data_get.value.info.behaviorContent[0] === "{") {
    data_behaviorContent.value = JSON.parse(
      data_get.value.info.behaviorContent
    );
  } else {
    data_behaviorContent.value = data_get.value.info.behaviorContent;
  }
}

onUnmounted(() => {
  intParamGet();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "Behavior");
});
</script>

<template>
  <div v-if="data_get.status" class="Card noEdit">
    <Form class="editBox" autocomplete="off">
      <div class="row">
        <div class="col-lg-12">
          <label class="textType">
            <span class="sTitle">單元</span>

            <input
              type="text"
              name="tableName"
              v-model="data_get.info.tableName"
              placeholder="單元"
            />
          </label>
        </div>

        <div class="col-lg-12">
          <label class="textType">
            <span class="sTitle">類別</span>

            <input
              type="text"
              name="behaviorType"
              v-model="data_get.info.behaviorType"
              placeholder="類別"
            />
          </label>
        </div>

        <div class="col-lg-12">
          <label class="textType">
            <span class="sTitle">時間</span>

            <input
              type="text"
              name="behaviorTime"
              :value="
                dayjs(data_get.info.behaviorTime).format('YYYY/MM/DD HH:mm')
              "
              placeholder="類別"
            />
          </label>
        </div>

        <div class="col-lg-12">
          <label class="textType">
            <span class="sTitle">執行者</span>

            <input
              type="text"
              name="employeeName"
              :value="data_get.info.employeeName"
              placeholder="類別"
            />
          </label>
        </div>

        <div class="col-lg-12">
          <label class="textType box_log">
            <span class="sTitle">Behavior Log</span>

            <template v-if="typeof data_behaviorContent === 'object'">
              <p v-for="(value, key) in data_behaviorContent">
                {{ key }} : {{ value }}
              </p>
            </template>
            <p v-else>{{ data_behaviorContent }}</p>
          </label>
        </div>
      </div>
    </Form>

    <div class="btnBox editBtn">
      <router-link
        :to="{ name: 'BehaviorList' }"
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
.box_log {
  border: 1px dashed #aaa;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
}
</style>
