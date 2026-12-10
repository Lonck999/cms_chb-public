<script setup>
import { ref } from "vue";
import { storeToRefs } from "pinia";
import { useGeneralStore } from "@/stores/General";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import Soft from "@/components/Soft.vue";

const props = defineProps({
  Fn_param1: { type: Number },
  Fn_param2: { type: String, default: null },
  Fn_delete: { type: Function },
  // Fn_param1: { type: Number, default: null },
  Fn_refresh: { type: Function },
});

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const confirming = ref(false);

// delete -------
const deleteConfirm = async () => {
  if (confirming.value) return;
  confirming.value = true;

  const res = await props.Fn_delete(props.Fn_param1, props.Fn_param2);

  if (res.data.status) {
    await props.Fn_refresh();
    showDeleteConfirmAlert.value = false;
    softAlert();
  } else {
    showDeleteConfirmAlert.value = false;
    showErrorAlert.value = true;
    errorMessage.value = res.data.errorMessage;
  }
  confirming.value = false;
};

// error box -------
const showErrorAlert = ref(false);
const errorMessage = ref("");

// soft box -------
const softShow = ref(false);
function softAlert() {
  softShow.value = true;
  setTimeout(() => (softShow.value = false), 2000);
}
</script>

<template>
  <LightBox name="warnLightBox" :lightShow="showDeleteConfirmAlert">
    <template #sayTitle>是否刪除資料 ?</template>
    <template #ssyText>刪除後無法恢復</template>
    <!-- <template #ssyText>進入刪除審核階段無法修改，如需編輯需等待刪除被駁回</template> -->
    <template #btnBox>
      <div class="btnBox">
        <button title="刪除" class="btn yellow" @click="deleteConfirm()">
          <SvgImg name="check"></SvgImg>刪除
        </button>
        <button
          title="取消"
          class="btn grayLight"
          @click="showDeleteConfirmAlert = false"
        >
          <SvgImg name="del"></SvgImg>取消
        </button>
      </div>
    </template>
  </LightBox>
  <LightBox name="warnLightBox" :lightShow="showErrorAlert">
    <template #sayTitle>{{ errorMessage }}</template>

    <template #btnBox>
      <div class="btnBox">
        <router-link
          to=""
          title="關閉"
          class="btn grayLight"
          @click="showErrorAlert = false"
        >
          <SvgImg name="del"></SvgImg>關閉
        </router-link>
      </div>
    </template>
  </LightBox>
  <Soft :softShow="softShow"> 刪除成功 </Soft>
</template>

<style lang="scss" scoped></style>
