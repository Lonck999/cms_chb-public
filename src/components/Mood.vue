<script setup>
import "@/assets/style/login.scss";
import { ref } from "vue";
const night = ref(JSON.parse(localStorage.getItem("dark")));
const mode = () => {
  night.value = !night.value;
  document.querySelector(".canvas").classList.toggle("dark");
  localStorage.setItem("dark", JSON.stringify(night.value));
};
</script>

<template>
  <a
    href="javascript:;"
    class="dn"
    @click="mode"
    :class="{ night: night }"
    title="切換顏色模式"
  >
    <span class="sun"></span>
    <!-- <img src="@/assets/images/icon/sun.svg" alt="" class="sun" /> -->
    <b></b>
    <span class="moon"></span>
    <!-- <img src="@/assets/images/icon/moon.svg" alt="" class="moon" /> -->
  </a>
</template>

<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

.mood {
  .dn {
    @include flex;

    b {
      width: 2px;
      height: 20px;
      background: #eee;
      margin: 0 10px;
      display: inline-block;
    }

    span {
      width: 16px;
      height: 16px;
      background: #fff;
      border-radius: 50%;
      border: 2px solid $dark;

      &.moon {
        background: $dark;
        box-shadow: none;
        opacity: 0.75;
        transform: scale(0.75);
      }

      // &.moon {
      //   width: 22px;
      //   opacity: 0.5;
      // }
    }

    &.night {
      span {
        transform: scale(0.75);
        opacity: 0.75;
        &.moon {
          opacity: 1;
          transform: scale(1);
          border: 2px solid #fff;
        }
      }
      // img {
      //   opacity: 0.5;
      //   &.moon {
      //     opacity: 1;
      //   }
      // }
    }
  }
}
</style>
