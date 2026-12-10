<script setup>
import { ref, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useGeneralStore } from "@/stores/General.js";
import { useDividendStore } from "@/stores/FnPage/Dividend.js";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import dayjs from "dayjs";

const store_general = useGeneralStore();
const { generalYearRange } = storeToRefs(store_general);
const { numberOnly, dateFormat, dateTrans, leaveSettingPage, onInvalidSubmit } =
  store_general;

const store_dividend = useDividendStore();
const { param_post } = storeToRefs(store_dividend);
const { postDividend, intParamPost } = store_dividend;

const router = useRouter();

onUnmounted(() => {
  intParamPost();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "Dividend");
});

// preset value for empty -------
const curYear = dayjs().year();
param_post.value.year = curYear;

// -----------------------------------
// const schema = Yup.object().shape({
//   exDividendDate: Yup.mixed().test(
//     "time_required",
//     "此為必填欄位",
//     (value) => param_post.value.exDividendDate
//   ),
//   exRightDate: Yup.mixed().test(
//     "time_required",
//     "此為必填欄位",
//     (value) => param_post.value.exRightDate
//   ),
//   releaseDate: Yup.mixed().test(
//     "time_required",
//     "此為必填欄位",
//     (value) => param_post.value.releaseDate
//   ),
//   listingDate: Yup.mixed().test(
//     "time_required",
//     "此為必填欄位",
//     (value) => param_post.value.listingDate
//   ),
//   cashDividend: Yup.mixed().test(
//     "numberRequired",
//     "此為必填欄位",
//     (value) => !!value
//   ),
//   stockDividend: Yup.mixed().test(
//     "numberRequired",
//     "此為必填欄位",
//     (value) => !!value
//   ),
// });

const schema = null;

// submit -------
const formSubmit = async (value) => {
  if (param_post.value.exDividendDate)
    param_post.value.exDividendDate = dateTrans(
      param_post.value.exDividendDate
    );
  if (param_post.value.exRightDate)
    param_post.value.exRightDate = dateTrans(param_post.value.exRightDate);
  if (param_post.value.releaseDate)
    param_post.value.releaseDate = dateTrans(param_post.value.releaseDate);
  if (param_post.value.listingDate)
    param_post.value.listingDate = dateTrans(param_post.value.listingDate);

  document.querySelector("body").classList.add("play", "add");

  const { data } = await postDividend();

  if (!data.status) {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "DividendList" });
  document.querySelector("body").classList.remove("play", "add");
};

// lightbox -------
const showLightBox = ref(false);
const post_res = ref({});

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
      id="dividendAdd"
      name="dividendAdd"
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
                <template v-for="year in generalYearRange" :key="year">
                  <option :value="year">{{ year }}</option>
                </template>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="textType" :class="{ errorType: errors.exDividendDate }">
            <span class="sTitle">除息日</span>
            <div class="timeType">
              <Field type="date" v-slot="{ field }" name="exDividendDate">
                <Datepicker
                  v-model="param_post.exDividendDate"
                  v-bind="field"
                  class="date_picker_fit"
                  :enableTimePicker="false"
                  :clearable="false"
                  :format="dateFormat"
                  autoApply
                  hideOffsetDates
                  placeholder="日期"
                />
              </Field>
            </div>
            <p v-show="errors.exDividendDate" class="errorMessage">
              {{ errors.exDividendDate }}
            </p>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="textType" :class="{ errorType: errors.exRightDate }">
            <span class="sTitle">除權日</span>
            <div class="timeType">
              <Field type="date" v-slot="{ field }" name="exRightDate">
                <Datepicker
                  v-model="param_post.exRightDate"
                  v-bind="field"
                  class="date_picker_fit"
                  :enableTimePicker="false"
                  :clearable="false"
                  :format="dateFormat"
                  autoApply
                  hideOffsetDates
                  placeholder="日期"
                />
              </Field>
            </div>
            <p v-show="errors.exRightDate" class="errorMessage">
              {{ errors.exRightDate }}
            </p>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="textType" :class="{ errorType: errors.releaseDate }">
            <span class="sTitle">發放日</span>
            <div class="timeType">
              <Field type="date" v-slot="{ field }" name="releaseDate">
                <Datepicker
                  v-model="param_post.releaseDate"
                  v-bind="field"
                  class="date_picker_fit"
                  :enableTimePicker="false"
                  :clearable="false"
                  :format="dateFormat"
                  autoApply
                  hideOffsetDates
                  placeholder="日期"
                />
              </Field>
            </div>
            <p v-show="errors.releaseDate" class="errorMessage">
              {{ errors.releaseDate }}
            </p>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="textType" :class="{ errorType: errors.listingDate }">
            <span class="sTitle">上市日</span>
            <div class="timeType">
              <Field type="date" v-slot="{ field }" name="listingDate">
                <Datepicker
                  v-model="param_post.listingDate"
                  v-bind="field"
                  class="date_picker_fit"
                  :enableTimePicker="false"
                  :clearable="false"
                  :format="dateFormat"
                  autoApply
                  hideOffsetDates
                  placeholder="日期"
                />
              </Field>
            </div>
            <p v-show="errors.listingDate" class="errorMessage">
              {{ errors.listingDate }}
            </p>
          </div>
        </div>

        <div class="col-lg-6">
          <span class="sTitle">現金股利</span>
          <label
            class="textType col-lg-12"
            :class="{ errorType: errors.cashDividend }"
          >
            <Field
              type="text"
              name="cashDividend"
              v-model.number="param_post.cashDividend"
              placeholder="必填"
              @keypress="numberOnly($event)"
            />
            <p v-show="errors.cashDividend" class="errorMessage">
              {{ errors.cashDividend }}
            </p>
          </label>
        </div>

        <div class="col-lg-6">
          <span class="sTitle">股票股利</span>
          <label
            class="textType col-lg-12"
            :class="{ errorType: errors.stockDividend }"
          >
            <Field
              type="text"
              name="stockDividend"
              v-model.number="param_post.stockDividend"
              placeholder="必填"
              @keypress="numberOnly($event)"
            />
            <p v-show="errors.stockDividend" class="errorMessage">
              {{ errors.stockDividend }}
            </p>
          </label>
        </div>
      </div>
    </Form>

    <div class="btnBox editBtn">
      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewFnPage' }"
        target="_blank"
        @click="openPreview(17)"
      >
        <SvgImg name="search"></SvgImg>預覽
      </router-link>
      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="dividendAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
      </button>

      <router-link
        :to="{ name: 'DividendList' }"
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
