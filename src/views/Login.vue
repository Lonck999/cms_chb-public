<script setup>
import { onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";

import { useLoginData } from "@/stores/Login";
import { useMenuData } from "@/stores/Menu";

import Mood from "@/components/Mood.vue";
import dayjs from "dayjs";

import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

const router = useRouter();
const store = useLoginData();
const menu = useMenuData();
const account = ref("");
const passWord = REDACTED"");
const acOrPassError = ref("");
const remId = ref(false);

const store_menu = useMenuData();
const { menuInfo } = storeToRefs(store_menu);
const { getMenu } = store_menu;

onMounted(() => {
  getCookie("id");
  if (getCookie("id")) {
    account.value = getCookie("id");
    remId.value = true;
  } else {
  }

  function getCookie(name) {
    let value = cookieToObj()[name]; // cookieToObj() 會拿到一個陣列
    if (value) return decodeURIComponent(value);
    else return "";
  }

  function cookieToObj() {
    const cookieObj = {};
    // 也許未來 cookie 不只一筆資料
    const cookieArr = document.cookie.split(";");

    let cookie;
    for (let i = 0; i < cookieArr.length; i++) {
      cookie = cookieArr[i].trim().split("=");
      cookieObj[cookie[0]] = cookie[1]; //物件key=value 用法，key需要用[]包起來 => cookieObj.aaa = xxx;
    }
    return cookieObj;
  }
});

const login = async () => {
  try {
    document.querySelector("body").classList.add("play", "login");
    localStorage.removeItem("token");

    await store.actionLogin(account.value, passWord.value);

    if (store.userInfoData.status) {
      localStorage.setItem("token", JSON.stringify(store.userInfoData.token));
      localStorage.setItem(
        "memberJobTitle",
        JSON.stringify(store.userInfoData.info.memberJobTitle)
      );
      localStorage.setItem(
        "departmentName",
        JSON.stringify(store.userInfoData.info.departmentName)
      );

      localStorage.setItem(
        "departmentCode",
        JSON.stringify(store.userInfoData.info.departmentCode)
      );

      localStorage.setItem(
        "memberName",
        JSON.stringify(store.userInfoData.info.memberName)
      );
      localStorage.setItem(
        "ipAddress",
        JSON.stringify(store.userInfoData.info.ipAddress)
      );
      localStorage.setItem(
        "memberId",
        JSON.stringify(store.userInfoData.info.memberId)
      );
      localStorage.setItem(
        "isReview",
        JSON.stringify(store.userInfoData.info.isReviewer)
      );
      localStorage.setItem(
        "isSuperManager",
        JSON.stringify(store.userInfoData.info.isSuperManager)
      );
      localStorage.setItem(
        "loginTime",
        JSON.stringify(
          dayjs(store.userInfoData.info.loginTime).format("YYYY/MM/DD A hh:mm")
        )
      );

      await getMenu();

      localStorage.setItem("menuInfo", JSON.stringify(menu.menuInfo));

      if (remId.value) {
        document.cookie = `id=${account.value}; max-age=604800`;
      } else document.cookie = "id= ; max-age=0";

      router.push({ name: "Index" });
    } else {
      acOrPassError.value = store.userInfoData.errorMessage;
    }

    document.querySelector("body").classList.remove("play", "login");
  } catch (error) {
    
  }
};
const schema = yup.object({
  account: yup.string().required("請輸入帳號"),
  passWord: yup.string().required("請輸入您的密碼"),
});
const onSubmit = () => {
  login();
};
</script>

<template>
  <div class="LoginBox">
    <div class="loginImg">
      <h1><img src="@/assets/images/Logo.png" /></h1>
      <div class="img">
        <p>Hi, Welcome back</p>
        <img src="@/assets/images/login/illustration_dashboard.png" alt="" />
      </div>
    </div>
    <div class="userInfo">
      <p class="title">公司資訊揭露網站後台登入</p>
      <Form
        id="loginForm"
        name="loginForm"
        @submit="onSubmit"
        :validation-schema="schema"
        v-slot="{ errors }"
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
            placeholder="帳號"
            v-model="account"
          />
          <p class="errorMessage" v-if="errors.account">
            {{ errors.account }}
          </p>
        </label>

        <label class="rem"
          ><input
            type="checkbox"
            name="type"
            v-model="remId"
            tabindex="-1"
          /><b></b>
          記住我
        </label>

        <!-- 密碼 -->
        <label
          for=""
          class="textType"
          :class="{ errorType: errors.passWord || acOrPassError }"
        >
          <Field
            name="passWord"
            type="password"
            placeholder="密碼"
            v-model="passWord"
          />
          <p class="errorMessage" v-if="errors.passWord">
            {{ errors.passWord }}
          </p>
          <p class="errorMessage" v-if="acOrPassError">
            {{ acOrPassError }}
          </p>
        </label>
      </Form>

      <p class="forget">
        <router-link :to="{ name: 'ForgetPassword' }" tabindex="-1"
          >忘記密碼</router-link
        >
      </p>
      <button class="login" form="loginForm">Login</button>
      <Mood></Mood>
    </div>
  </div>
</template>

<style lang="scss" scoped src="@/assets/style/login.scss"></style>
