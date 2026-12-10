<script setup>
import Menu from "@/components/Menu.vue";
import Title from "@/components/Title.vue";
import { ref, onMounted } from "vue";
// const catchTitle = (i) => {
//   titleLayout.value = i;
// };
const closeMobileMenu = () => {
  if (document.querySelector(".Menu")?.className.indexOf("focus") > -1) {
    document.querySelector(".Menu")?.classList.remove("focus");
    document.querySelector(".contentBox")?.classList.remove("hide");
    document.querySelector("main")?.classList.remove("hide");
  }
};
onMounted(() => {
  window.addEventListener("resize", function (e) {
    const ww = e.target.innerWidth;
    if (ww > 1199) {
      document.querySelector(".Menu")?.classList.remove("focus");
      document.querySelector(".contentBox")?.classList.remove("hide");
      document.querySelector("main")?.classList.remove("hide");
    }
  });
});
</script>

<template>
  <div class="mainBox">
    <Menu />
    <main>
      <div class="contentBlock">
        <Title />
        
        <div class="contentBox" @click="closeMobileMenu()">
          <RouterView />
        </div>
      </div>
    </main>
    <footer>© CHB All rights reserved.</footer>
  </div>
</template>

<style lang="scss" scoped></style>
