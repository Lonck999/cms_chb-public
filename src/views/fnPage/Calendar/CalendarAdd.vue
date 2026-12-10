<script setup>
import { ref, computed, onUnmounted, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useCalendar } from "@/stores/FnPage/Calendar";
import { useGeneralStore } from "@/stores/General.js";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";

const router = useRouter();

const store_common = useCommonData();
const { dropdown_calendarType } = storeToRefs(store_common);
const { getCalendarType } = store_common;

const store_calendar = useCalendar();
const { param_post } = storeToRefs(store_calendar);
const { postCalendar, intParamPost } = store_calendar;

const store_general = useGeneralStore();
const { dateFormat, dateTrans, leaveSettingPage, onInvalidSubmit } =
  store_general;

onMounted(async () => {
  await getCalendarType();
});

onUnmounted(() => {
  intParamPost();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "Calendar");
});

// date -------
const clearTime = () => {
  if (
    new Date(param_post.value.startDate) <= new Date(param_post.value.endDate)
  )
    return;
  param_post.value.endDate = "";
};

// -----------------------------------
const schema = Yup.object().shape({
  startDate: Yup.mixed().test(
    "time_required",
    "此為必填欄位",
    (value) => !!param_post.value.startDate
  ),
  // event_CN: Yup.string().required("此為必填欄位"),
});

// submit -------
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  param_post.value.startDate = dateTrans(param_post.value.startDate);
  param_post.value.endDate = dateTrans(param_post.value.endDate);

  const { data } = await postCalendar();

  if (data.status) {
    // fileSubmit();
    // if (promises.value.length) await Promise.all(promises.value);
  } else {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "CalendarList" });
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
      dropdown_calendarType.value.find(
        (item) => item.value === param_post.value.calendarType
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
      id="calendarAdd"
      name="calendarAdd"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      @keydown.enter.prevent=""
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <div class="col-lg-12">
          <div class="selectBox mb-1rem">
            <span class="sTitle">項目</span>

            <label>
              <select
                v-model="param_post.calendarType"
                :class="{ selectNull: !param_post?.calendarType }"
              >
                <option :value="null">請選擇</option>
                <option
                  v-for="item in dropdown_calendarType"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.text_CN }}
                </option>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>

          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.event_CN }"
            >
              <span class="sTitle">繁中</span>
              <Field
                type="text"
                name="event_CN"
                v-model="param_post.event_CN"
                placeholder="必填"
              />
              <p v-show="errors.event_CN" class="errorMessage">
                {{ errors.event_CN }}
              </p>
            </label>
            <label class="textType col-lg-12">
              <span class="sTitle">Event</span>
              <input
                type="text"
                v-model="param_post.event_ENG"
                placeholder="English"
              />
            </label>
          </div>
        </div>

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">日期</span></label>
          <div class="laminate">
            <div
              class="textType col-lg-6"
              :class="{ errorType: errors.startDate }"
            >
              <span class="sTitle">開始日*</span>
              <div class="timeType">
                <Field type="date" v-slot="{ field }" name="startDate">
                  <Datepicker
                    v-model="param_post.startDate"
                    v-bind="field"
                    class="date_picker_fit"
                    :enableTimePicker="false"
                    :clearable="false"
                    :format="dateFormat"
                    autoApply
                    hideOffsetDates
                    placeholder="必填"
                    @update:model-value="clearTime()"
                  />
                </Field>
              </div>
              <p v-show="errors.startDate" class="errorMessage">
                {{ errors.startDate }}
              </p>
            </div>
            <div
              class="textType col-lg-6"
              :class="{ disabled: !param_post.startDate }"
            >
              <span class="sTitle">結束日</span>
              <div class="timeType">
                <Datepicker
                  v-model="param_post.endDate"
                  class="date_picker_fit"
                  :enableTimePicker="false"
                  :clearable="false"
                  :format="dateFormat"
                  :minDate="param_post.startDate"
                  autoApply
                  hideOffsetDates
                  placeholder="結束日"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">主辦單位</span></label>
          <div class="laminate">
            <label
              class="textType col-lg-12"
              :class="{ errorType: errors.host_CN }"
            >
              <span class="sTitle">繁中</span>

              <input
                type="text"
                name="host_CN"
                v-model="param_post.host_CN"
                placeholder="主辦單位"
              />
            </label>

            <label class="textType col-lg-12">
              <span class="sTitle">Host</span>
              <input
                type="text"
                v-model="param_post.host_ENG"
                placeholder="English"
              />
            </label>
          </div>
        </div>

        <div class="col-lg-12">
          <div class="RCBox">
            <span class="sTitle">地點</span>
            <div class="box">
              <label>
                <input
                  v-model="param_post.place"
                  type="radio"
                  name="type"
                  value="online"
                />
                <b></b>
                線上
              </label>
              <label>
                <input
                  v-model="param_post.place"
                  type="radio"
                  name="type"
                  value="offline"
                />
                <b></b>
                實體
              </label>
            </div>
          </div>
        </div>
        <template v-if="param_post.place === 'offline'">
          <div class="col-lg-12">
            <label class="textType"><span class="sTitle">地址</span></label>
            <div class="laminate">
              <label class="textType col-lg-12">
                <span class="sTitle">繁中</span>
                <input
                  type="text"
                  v-model="param_post.address_CN"
                  placeholder="地址"
                />
              </label>
              <label class="textType col-lg-12">
                <span class="sTitle">Location</span>
                <input
                  type="text"
                  v-model="param_post.address_ENG"
                  placeholder="English"
              /></label>
            </div>
          </div>
        </template>

        <div v-else-if="param_post.place === 'online'" class="col-lg-6">
          <span class="sTitle">超連結</span>
          <label class="textType col-lg-12">
            <input type="text" v-model="param_post.link" placeholder="必填" />
          </label>
        </div>
      </div>
    </Form>

    <div class="btnBox editBtn">
      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewFnPage' }"
        target="_blank"
        @click="openPreview(14)"
      >
        <SvgImg name="search"></SvgImg>預覽
      </router-link>
      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="calendarAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
      </button>

      <router-link
        :to="{ name: 'CalendarList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
