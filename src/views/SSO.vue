<script setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";

import { useLoginData } from "@/stores/Login";
import { useMenuData } from "@/stores/Menu";

import ErrorCard from "@/components/ErrorCard.vue";
import dayjs from "dayjs";

import axios from "axios";

const store_menu = useMenuData();
const { menuInfo } = storeToRefs(store_menu);
const { getMenu } = store_menu;

const route = useRoute();
const router = useRouter();

const sid = ref();
const tid = ref();
const bid = ref();
const ou_type = ref();

// sid === 1 為審核帳號、輸入其他為一般帳號
const param_presetting = async () => {
  sid.value = route.query.sid;
  bid.value = route.query.bid;
  tid.value = route.query.tid;
  ou_type.value = route.query.ou_type;
};

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");

  param_presetting();
  await firstFetching();

  document.querySelector("body").classList.remove("play", "load");
});

const urlArray = import.meta.url.split("/");
const urlConfig = `${urlArray[0]}//${urlArray[2]}/${urlArray[3]}/urlConfig.json`;

const data_login = ref({});
const firstFetching = async () => {
  try {
    const loginType = (await axios.get(urlConfig)).data.loginType;

    let res;

    if (loginType === "SSO") {
      if (!sid.value || !tid.value || !bid.value) {
        loginStatus.value = false;
        data_login.value.errorMessage = "網址不完整，";
        return;
      }

      const param = {
        sid: sid.value,
        task_id: tid.value,
        btn_id: bid.value,
        ou_type: ou_type.value ? ou_type.value : 1,
      };

      res = await axios.post("Account/SSO_login", param);
    } else {
      if (!sid.value) {
        loginStatus.value = false;
        data_login.value.errorMessage = "網址不完整，";
        return;
      }

      res = await axios.post("Account/AD_login", {
        sid: sid.value,
      });
    }

    data_login.value = res.data;

    if (res.data.status) {
      loginStatus.value = true;

      localStorage.setItem("token", JSON.stringify(res.data.info.token));
      localStorage.setItem(
        "memberJobTitle",
        JSON.stringify(res.data.info.memberJobTitle)
      );
      localStorage.setItem(
        "departmentName",
        JSON.stringify(res.data.info.departmentName)
      );

      localStorage.setItem(
        "departmentCode",
        JSON.stringify(res.data.info.departmentCode)
      );

      localStorage.setItem(
        "memberName",
        JSON.stringify(res.data.info.memberName)
      );
      localStorage.setItem(
        "ipAddress",
        JSON.stringify(res.data.info.ipAddress)
      );
      localStorage.setItem("memberId", JSON.stringify(res.data.info.memberId));
      localStorage.setItem(
        "isReview",
        JSON.stringify(res.data.info.isReviewer)
      );
      localStorage.setItem(
        "isSuperManager",
        JSON.stringify(res.data.info.isSuperManager)
      );
      localStorage.setItem(
        "loginTime",
        JSON.stringify(
          dayjs(res.data.info.loginTime).format("YYYY/MM/DD A hh:mm")
        )
      );

      await getMenu();
      localStorage.setItem("menuInfo", JSON.stringify(menuInfo.value));

      router.push({ name: "Index" });
    } else {
      loginStatus.value = false;
      // acOrPassError.value = store.userInfoData.errorMessage;
    }
  } catch (error) {
    
  }
};

const loginStatus = ref(true);
</script>

<template>
  <div>
    <h1 v-if="loginStatus">Loading...</h1>

    <div class="error_block" v-else>
      <h1>登入失敗</h1>
      <p class="error_text">
        <template v-if="data_login?.remark">
          {{ data_login.remark }}：
          <br />
        </template>
        {{ data_login.errorMessage }}
        請聯繫資訊人員
      </p>

      <p></p>
    </div>
  </div>
</template>

<style lang="scss">
.error_block {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  max-width: 1000px;
  height: 100vh;
  margin: auto;
  overflow: auto;

  h1 {
    font-size: 3rem;
    font-weight: 700;
  }

  .error_text {
    line-height: 1.75;
  }
}
</style>
