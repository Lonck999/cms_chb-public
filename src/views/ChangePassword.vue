<script setup>
import "@/assets/style/login.scss";
import Mood from "@/components/Mood.vue";
import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import { ref, computed } from "vue";
import { useRouter } from "vue-router";

import { useLoginData } from "@/stores/Login";

import PicCode from "@/components/PicCode.vue";

import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

const router = useRouter();
const store = useLoginData();

const checkCodeRef = ref(null); // 驗證碼套件
const code = ref(""); // 驗證碼欄位
const codeError = ref(false); // 驗證碼錯誤訊息

const passwordS = ref(""); // 再次確認密碼欄位

const noTheSame = ref(false);

// 密碼顯示開關
const eyesType = ref(false);
const inputType = computed(() => {
  if (eyesType.value == true) {
    return "text";
  } else {
    return "password";
  }
});

const passwordVs = () => {
  if (passwordS.value != store.changeData.p) {
    noTheSame.value = true;
  } else {
    noTheSame.value = false;
  }
};

// 送出
const send = async () => {
  if (passwordS.value != store.changeData.p) {
    return;
  } else {
    if (passwordS != store.changeData.p) {
      codeError.value = true;
      checkCodeRef.value.handleDraw();
      return;
    } else if (checkCodeRef.value.imgCode != code.value) {
      codeError.value = true;
      checkCodeRef.value.handleDraw();
      return;
    }
  }

  await store.actionChang();
  if (store.forgetMsg.status) {
    lightShow.value = true;
  } else {
  }
};

// 跳窗
const lightShow = ref(false);

// 基本驗證
const schema = yup.object({
  password: yup.string().required("請輸入新密碼"),
  passwordS: yup.string().required("密碼不相符"),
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
        <!-- 密碼 -->
        <label for="" class="textType" :class="{ errorType: errors.password }">
          <Field
            name="password"
            :type="inputType"
            placeholder="請輸入新密碼"
            v-model="store.changeData.p"
          />
          <p class="eyes" @click="eyesType = !eyesType">
            <SvgImg :name="eyesType ? 'eyesOpen' : 'eyesClose'"></SvgImg>
          </p>
          <p class="errorMessage" v-if="errors.password">
            <template v-if="errors.password">
              {{ errors.password }}
            </template>
          </p>
        </label>
        <label
          for=""
          class="textType"
          :class="{ errorType: errors.passwordS || noTheSame }"
        >
          <Field
            name="passwordS"
            type="text"
            placeholder="請再次輸入新密碼"
            v-model="passwordS"
            @input="passwordVs()"
          />
          <p class="errorMessage" v-if="errors.passwordS || noTheSame">
            密碼不相符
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
      <p class="remind"></p>
      <button class="login" @click="" form="forgetForm">送出</button>
      <router-link :to="{ name: 'Login' }" class="login gray">返回</router-link>
      <Mood></Mood>
    </div>
  </div>
</template>
