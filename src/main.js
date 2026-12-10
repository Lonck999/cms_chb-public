import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "@/App.vue";
import router from "@/router";
import FloatingVue from "floating-vue";

import "floating-vue/dist/style.css";
import "@/assets/style/main.scss";

import CKEditor from "@ckeditor/ckeditor5-vue";
import axios from "axios";
// import { collapseRtl } from "naive-ui/es/collapse/styles";
import { defaultImg } from "@/assets/Javascript";

const app = createApp(App);

app.use(CKEditor);
app.use(router);
app.use(createPinia());
app.use(FloatingVue, {
  themes: {
    menu: {
      delay: { hide: 0 },
      // $extend: "menu",
    },
  },
});

app.directive("src", defaultImg);

// api & https resetting -------
const urlArray = import.meta.url.split("/");
const urlConfig = `${urlArray[0]}//${urlArray[2]}/${urlArray[3]}/urlConfig.json`;
let correctUrl;
let redirectUrl;
// https://api.example.com

// app mount is in here -------
axios.get(urlConfig).then((res) => {
  correctUrl = res.data.backUrl;
  redirectUrl = res.data.frontUrl;
  sessionStorage.setItem("imgUrl", res.data.imgUrl);
  axios.defaults.baseURL = res.data.url;

  // real mount -------
  // console.log("correctUrl :>> ", correctUrl);
  // console.log("urlArray :>> ", urlArray);
  if (urlArray[2] !== correctUrl) {
    let link = document.createElement("a");
    link.style.display = "none";
    link.href = redirectUrl;
    document.body.appendChild(link);
    link.click();
  } else {
    app.mount("#app");
  }
});

// app.mount("#app");

// axios.defaults.baseURL = "https://api.example.com/api/";
// axios.defaults.baseURL = "http://api.example.com/api/";

// 230629 -------
// axios.defaults.baseURL = "http://api.example.com/api/"; // 開發用
// axios.defaults.baseURL = "http://api.example.com/CmsApi/api/";

// 230705 webcomm -------
// axios.defaults.baseURL = "https://api.example.com/CmsApi/api";

// 230718 -------
// 工程師使用 http://api.example.com/api/
// PM 使用 http://api.example.com/api/

// const urlArray = import.meta.url.split("/");
// const urlConfig = `${urlArray[0]}//${urlArray[2]}/${urlArray[3]}/urlConfig.json`;

// // axios.get("urlConfig.json").then((res) => {
// axios.get(urlConfig).then((res) => {
//   sessionStorage.setItem("imgUrl", res.data.imgUrl);
//   axios.defaults.baseURL = res.data.url;
// });

// error handle -------
axios.interceptors.request.use(
  (config) => {
    const JwtToken = JSON.parse(localStorage.getItem("token"));

    if (JwtToken) {
      config.headers.Authorization = `Bearer ${JwtToken}`;
    }
    return config;
  },
  (error) => {
    // console.log("request error :>> ", error);
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // console.log("MainError :>> ", error);

    if (error.response.status === 401) {
      router.push({ name: "Login" });
      return Promise.reject(error);
    }
  }
);
