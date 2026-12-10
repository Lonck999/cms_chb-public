<script setup>
import SvgImg from "@/components/Svg.vue";
import { useBasicData } from "@/stores";
import { useRoute } from "vue-router";
import { computed } from "vue";
const route = useRoute();
const store = useBasicData();

const title = computed(() => {
  return store.titleParam.find((item) => item.routeName === route.name).title;
});

const mobileMenu = () => {
  document.querySelector(".Menu").classList.add("focus");
  document.querySelector(".contentBox").classList.add("hide");
  document.querySelector("main").classList.add("hide");
};

// const memberIdNum = localStorage.getItem("memberId");
</script>

<template>
  <div class="sMenu">
    <p class="switchBox">
      <a href="javascript:;" class="mobileSwitch" @click="mobileMenu()">
        <SvgImg name="mobile"></SvgImg>
      </a>
      <router-link to="Index" class="m_logo">
        <img src="@/assets/images/Logo.png" />
      </router-link>
    </p>
    <div class="operate">
      <!-- <router-link
        :to="{ name: 'DepartmentEdit', params: { id: memberIdNum ?? 0 } }"
        title="修改密碼"
      >
        <SvgImg name="pin"></SvgImg>
      </router-link> -->

      <router-link :to="{ name: 'Login' }" title="登出">
        <SvgImg name="sign_out"></SvgImg>
      </router-link>
    </div>
  </div>
  
  <div class="title">
    <h2>{{ title }}</h2>
    <div class="bread">
      <span class="home">CHB</span>
      <span>{{ title }}</span>
    </div>
  </div>
</template>
