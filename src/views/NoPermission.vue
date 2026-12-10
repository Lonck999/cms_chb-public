<script setup>
import { useRouter } from "vue-router";
const router = useRouter();

const goHomeCheck = () => {
  const token = JSON.parse(localStorage.getItem("token"));

  token ? router.push({ name: "Index" }) : router.push({ name: "Login" });
};
</script>

<template>
  <div class="OopsBox">
    <img src="@/assets/images/error404.png" class="mainImg" />
    <p class="l1">抱歉，我們找不到頁面</p>
    <p class="l2">沒關係，可以從下方回到首頁</p>
    <div class="btnBox">
      <button class="btn always" @click="goHomeCheck()">返回首頁</button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.OopsBox {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 16px;
  width: 100%;
  min-height: 100vh;

  background: url(@/assets/images/error404_bg.png) no-repeat left -50px bottom -75px,
    url(@/assets/images/error404_bg.png) no-repeat top -50px right -75px;
  background-size: 200px;

  > img {
    width: 50%;
    min-width: 320px;
  }

  > .l1 {
    font-size: 1.5rem;
    font-weight: bolder;
  }
}
</style>
