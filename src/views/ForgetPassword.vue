<script setup>
import "@/assets/style/login.scss";
import Mood from "@/components/Mood.vue";
import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import { ref } from "vue";
import { useRouter } from "vue-router";

import { useLoginData } from "@/stores/Login";

import PicCode from "@/components/PicCode.vue";

import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

const router = useRouter();
const store = useLoginData();
const acOrPassError = ref("");
const checkCodeRef = ref(null);
const code = ref("");
const codeError = ref(false);

const send = async () => {
  localStorage.removeItem("token");
  if (checkCodeRef.value.imgCode != code.value) {
    codeError.value = true;
    checkCodeRef.value.handleDraw();
    return;
  }
  await store.actionForget();
  if (store.forgetMsg.status) {
    lightShow.value = true;
  } else {
    acOrPassError.value = store.forgetMsg.errorMessage;
  }
};

// 跳窗
const lightShow = ref(false);

// 基本驗證
const schema = yup.object({
  account: yup.string().required("請輸入帳號"),
});
const onSubmit = () => {
  send();
};
</script>
<template>
  <LightBox name="mailLightBox" :lightShow="lightShow">
    <template #sayTitle>已發送連結</template>
    <template #ssyText>修改連結已發送到您的信箱</template>
    <template #btnBox>
      <div class="btnBox">
        <router-link :to="{ name: 'Login' }" class="btn always">
          <SvgImg name="back"></SvgImg>返回登入頁
        </router-link>
      </div>
    </template>
  </LightBox>
  <div class="LoginBox">
    <div class="loginImg">
      <h1><img src="@/assets/images/Logo.png" /></h1>
      <div class="img">
        <p>Hi, Welcome back</p>
        <img src="@/assets/images/login/illustration_dashboard.png" alt="" />
      </div>
    </div>
    <div class="userInfo">
      <p class="title">公司資訊揭露網站後台登入 - 忘記密碼</p>
      <Form
        id="forgetForm"
        name="forgetForm"
        @submit="onSubmit"
        :validation-schema="schema"
        v-slot="{ errors }"
        @keyup.enter="login()"
        autocomplete="off"
      >
        <!-- 帳號 -->
        <label
          for=""
          class="textType"
          :class="{ errorType: errors.account || acOrPassError }"
        >
          <Field
            name="account"
            type="text"
            placeholder="請輸入您的帳號"
            v-model="store.forgetData.account"
          />
          <p class="errorMessage" v-if="errors.account || acOrPassError">
            <template v-if="errors.account">
              {{ errors.account }}
            </template>
            <template v-if="acOrPassError">
              {{ acOrPassError }}
            </template>
          </p>
        </label>
        <!-- 密碼 -->
        <label class="code" :class="{ errorType: codeError }">
          <input
            name="code"
            type="text"
            placeholder="驗證碼"
            v-model="code"
            @input="codeError = false"
          />
          <PicCode ref="checkCodeRef" />
          <p class="errorMessage" v-if="codeError">驗證碼錯誤</p>
        </label>
      </Form>
      <p class="remind">請輸入帳號，系統會發送修改密碼連結到您的信箱</p>
      <button class="login" @click="" form="forgetForm">送出</button>
      <router-link :to="{ name: 'Login' }" class="login gray">返回</router-link>
      <Mood></Mood>
    </div>
  </div>
</template>
