<script setup>
import { ref } from "vue";
import { storeToRefs } from "pinia";
import { useGeneralStore } from "@/stores/General";
import { useRouter } from "vue-router";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import Soft from "@/components/Soft.vue";

const props = defineProps({
  Fn_confirm: { type: Function },
  Fn_param1: { default: null },
  nextRouteName: { type: String, default: "" },
});

const router = useRouter();

const store_general = useGeneralStore();
const { showConfirmLightBox, forceUpdate } = storeToRefs(store_general);
const confirming = ref(false);

const confirmClick = async () => {
  showConfirmLightBox.value = false;
  if (confirming.value) return;
  confirming.value = true;
  document.querySelector("body").classList.add("play", "save");

  const res = await props.Fn_confirm(props.Fn_param1);

  if (res.data.status) {
    showConfirmLightBox.value = false;
    softAlert();

    if (props.nextRouteName === "currentPage") forceUpdate.value++;
    else if (!!props.nextRouteName) router.push({ name: props.nextRouteName });
    else router.go(-1);
  } else {
    showConfirmLightBox.value = false;
    errorLightBox.value = true;
    errorMessage.value = res.data.errorMessage;
  }

  
  confirming.value = false;
  document.querySelector("body").classList.remove("play", "save");
};

// error box -------
const errorLightBox = ref(false);
const errorMessage = ref("");

// soft box -------
const showSoft = ref(false);
function softAlert() {
  showSoft.value = true;
  setTimeout(() => (showSoft.value = false), 2000);
}
</script>

<template>
  <div>
    <LightBox name="warnLightBox" :lightShow="showConfirmLightBox">
      <template #sayTitle><slot name="title"></slot></template>
      <template #ssyText><slot name="text"></slot></template>

      <template #btnBox>
        <slot name="btnBox">
          <div class="btnBox">
            <button title="確認" class="btn yellow" @click="confirmClick">
              <SvgImg name="check"></SvgImg>確認
            </button>
            <button
              title="取消"
              class="btn grayLight"
              @click="showConfirmLightBox = false"
            >
              <SvgImg name="del"></SvgImg>取消
            </button>
          </div>
        </slot>
      </template>
    </LightBox>

    <LightBox name="warnLightBox" :lightShow="errorLightBox">
      <template #sayTitle>{{ errorMessage }}</template>

      <template #btnBox>
        <div class="btnBox">
          <router-link
            to=""
            title="關閉"
            class="btn grayLight"
            @click="errorLightBox = false"
          >
            <SvgImg name="del"></SvgImg>關閉
          </router-link>
        </div>
      </template>
    </LightBox>

    <Soft :showSoft="showSoft">成功</Soft>
  </div>
</template>

<style lang="scss" scoped>
.btn {
  border: none;
}
</style>
