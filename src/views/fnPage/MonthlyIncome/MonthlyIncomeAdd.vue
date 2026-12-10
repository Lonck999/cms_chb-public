<script setup>
import { onMounted, onUnmounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave } from "vue-router";

import { useGeneralStore } from "@/stores/General.js";
import { useMonthlyIncome } from "@/stores/FnPage/MonthlyIncome.js";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";

const store_general = useGeneralStore();
const { generalYearRange } = storeToRefs(store_general);
const { numberOnly, leaveSettingPage, onInvalidSubmit, blurThousandTrans } =
  store_general;

const store_monthlyIncome = useMonthlyIncome();
const { param_post } = storeToRefs(store_monthlyIncome);
const { postMonthlyIncome, intParamPost } = store_monthlyIncome;

const router = useRouter();

// preset value for empty -------
const curYear = dayjs().year();
const curMonth = dayjs().month();
param_post.value.year = curYear;
param_post.value.month = curMonth + 1;

onMounted(() => {});
onUnmounted(() => {
  intParamPost();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "MonthlyIncome");
});

// -----------------------------------
const schema = Yup.object().shape({
  operatingIncome: Yup.mixed().test(
    "require",
    "此為必填欄位",
    (value) => !!value
  ),
  netProfitBeforeTax: Yup.mixed().test(
    "require",
    "此為必填欄位",
    (value) => !!value
  ),
  epsBeforeTax: Yup.mixed().test("require", "此為必填欄位", (value) => !!value),
  accumulationOperatingIncome: Yup.mixed().test(
    "require",
    "此為必填欄位",
    (value) => !!value
  ),
  accumulationNetProfitBeforeTax: Yup.mixed().test(
    "require",
    "此為必填欄位",
    (value) => !!value
  ),
  accumulationEPSBeforeTax: Yup.mixed().test(
    "require",
    "此為必填欄位",
    (value) => !!value
  ),
});

const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "add");

  const { data } = await postMonthlyIncome();

  if (!data.status) {
    post_res.value = data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "MonthlyIncomeList" });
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
    <!-- <p class="topRemind">*必填</p> -->
    <Form
      class="editBox"
      id="monthlyIncomeAdd"
      name="monthlyIncomeAdd"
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
          <div class="selectBox">
            <span class="sTitle">月份</span>
            <label>
              <select v-model="param_post.month">
                <template v-for="item in 12" :key="item">
                  <option :value="item">{{ item }} 月</option>
                </template>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div>

        <div class="col-lg-4">
          <span class="sTitle">合併營業收益(千元)*</span>
          <label
            class="textType col-lg-12"
            :class="{ errorType: errors.operatingIncome }"
          >
            <Field
              v-model="param_post.operatingIncome_show"
              type="text"
              name="operatingIncome"
              placeholder="必填"
              maxlength="15"
              @focus="
                !!param_post.operatingIncome
                  ? (param_post.operatingIncome_show = Number(
                      param_post.operatingIncome
                    ))
                  : null
              "
              @blur="
                blurThousandTrans(
                  $event.target.value,
                  'operatingIncome',
                  param_post
                )
              "
              @keypress="numberOnly($event)"
            />
            <p v-show="errors.operatingIncome" class="errorMessage">
              {{ errors.operatingIncome }}
            </p>
          </label>
        </div>

        <div class="col-lg-4">
          <span class="sTitle">合併稅前淨利(千元)*</span>
          <label
            class="textType col-lg-12"
            :class="{ errorType: errors.netProfitBeforeTax }"
          >
            <Field
              v-model="param_post.netProfitBeforeTax_show"
              type="text"
              name="netProfitBeforeTax"
              placeholder="必填"
              maxlength="15"
              @focus="
                !!param_post.netProfitBeforeTax
                  ? (param_post.netProfitBeforeTax_show = Number(
                      param_post.netProfitBeforeTax
                    ))
                  : null
              "
              @blur="
                blurThousandTrans(
                  $event.target.value,
                  'netProfitBeforeTax',
                  param_post
                )
              "
              @keypress="numberOnly($event)"
            />
            <p v-show="errors.netProfitBeforeTax" class="errorMessage">
              {{ errors.netProfitBeforeTax }}
            </p>
          </label>
        </div>

        <div class="col-lg-4">
          <span class="sTitle">合併稅前每股盈餘(元)*</span>
          <label
            class="textType col-lg-12"
            :class="{ errorType: errors.epsBeforeTax }"
          >
            <Field
              v-model="param_post.epsBeforeTax_show"
              type="text"
              name="epsBeforeTax"
              placeholder="必填"
              maxlength="15"
              @focus="
                !!param_post.epsBeforeTax
                  ? (param_post.epsBeforeTax_show = Number(
                      param_post.epsBeforeTax
                    ))
                  : null
              "
              @blur="
                blurThousandTrans(
                  $event.target.value,
                  'epsBeforeTax',
                  param_post
                )
              "
              @keypress="numberOnly($event)"
            />
            <p v-show="errors.epsBeforeTax" class="errorMessage">
              {{ errors.epsBeforeTax }}
            </p>
          </label>
        </div>

        <p class="rowLine"></p>

        <div class="col-lg-12">
          <label class="textType"><span class="sTitle">累計</span></label>
          <div class="laminate flex1">
            <label
              class="textType"
              :class="{ errorType: errors.accumulationOperatingIncome }"
            >
              <span class="sTitle">合併營業收益(千元)*</span>

              <Field
                v-model="param_post.accumulationOperatingIncome_show"
                type="text"
                name="accumulationOperatingIncome"
                placeholder="必填"
                maxlength="15"
                @focus="
                  !!param_post.accumulationOperatingIncome
                    ? (param_post.accumulationOperatingIncome_show = Number(
                        param_post.accumulationOperatingIncome
                      ))
                    : null
                "
                @blur="
                  blurThousandTrans(
                    $event.target.value,
                    'accumulationOperatingIncome',
                    param_post
                  )
                "
                @keypress="numberOnly($event)"
              />
              <p
                v-show="errors.accumulationOperatingIncome"
                class="errorMessage"
              >
                {{ errors.accumulationOperatingIncome }}
              </p>
            </label>
            <label
              class="textType"
              :class="{ errorType: errors.accumulationNetProfitBeforeTax }"
            >
              <span class="sTitle">合併稅前淨利(千元)*</span>
              <Field
                v-model="param_post.accumulationNetProfitBeforeTax_show"
                type="text"
                name="accumulationNetProfitBeforeTax"
                placeholder="必填"
                maxlength="15"
                @focus="
                  !!param_post.accumulationNetProfitBeforeTax
                    ? (param_post.accumulationNetProfitBeforeTax_show = Number(
                        param_post.accumulationNetProfitBeforeTax
                      ))
                    : null
                "
                @blur="
                  blurThousandTrans(
                    $event.target.value,
                    'accumulationNetProfitBeforeTax',
                    param_post
                  )
                "
                @keypress="numberOnly($event)"
              />
              <p
                v-show="errors.accumulationNetProfitBeforeTax"
                class="errorMessage"
              >
                {{ errors.accumulationNetProfitBeforeTax }}
              </p>
            </label>
            <label
              class="textType"
              :class="{ errorType: errors.accumulationEPSBeforeTax }"
            >
              <span class="sTitle">合併稅前每股盈餘(元)*</span>
              <Field
                v-model="param_post.accumulationEPSBeforeTax_show"
                type="text"
                name="accumulationEPSBeforeTax"
                placeholder="必填"
                maxlength="15"
                @focus="
                  !!param_post.accumulationEPSBeforeTax
                    ? (param_post.accumulationEPSBeforeTax_show = Number(
                        param_post.accumulationEPSBeforeTax
                      ))
                    : null
                "
                @blur="
                  blurThousandTrans(
                    $event.target.value,
                    'accumulationEPSBeforeTax',
                    param_post
                  )
                "
                @keypress="numberOnly($event)"
              />
              <p v-show="errors.accumulationEPSBeforeTax" class="errorMessage">
                {{ errors.accumulationEPSBeforeTax }}
              </p>
            </label>
          </div>
        </div>
      </div>
    </Form>

    <div class="btnBox editBtn">
      <router-link
        class="btn yellow"
        :to="{ name: 'PreviewFnPage' }"
        target="_blank"
        @click="openPreview(12)"
      >
        <SvgImg name="search"></SvgImg>預覽
      </router-link>
      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="monthlyIncomeAdd"
      >
        <SvgImg name="upload"></SvgImg>新增
      </button>

      <router-link
        :to="{ name: 'MonthlyIncomeList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
