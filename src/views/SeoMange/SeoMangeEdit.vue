<script setup>
import "@/assets/style/edit.scss";
import SvgImg from "@/components/Svg.vue";
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useSeoMangeData } from "@/stores/SeoMange";
import { storeToRefs } from "pinia";

const store = useSeoMangeData();
const { param_putSeoMange } = storeToRefs(store);
const { getSeoMange, putSeoMange } = store;

onMounted(async () => {
  document.querySelector("body").classList.add("play", "add");
  await getSeoMange();

  if (!param_putSeoMange.keywords) {
    param_putSeoMange.keywords = ["", "", "", "", ""];
  }
  document.querySelector("body").classList.remove("play", "add");
});

// 送出
const send = async () => {
  document.querySelector("body").classList.add("play", "save");
  await putSeoMange();
  document.querySelector("body").classList.remove("play", "save");
};

// 權限相關
const menuInfo = JSON.parse(localStorage.getItem("menuInfo"));
const routeLimit = computed(() => {
  const unit = menuInfo.find((item) => {
    return item.menuId =REDACTED;
  });
  return unit;
});
</script>

<template>
  <div class="Card">
    <form class="editBox" autocomplete="off">
      <div class="row">
        <div class="col-lg-12">
          <div class="seoBox main">
            <div class="col-lg-12">
              <span class="sTitle">SEO-Title</span>
              <label class="textType col-lg-12">
                <input type="text" v-model="param_putSeoMange.title" />
                <!-- <b class="remind">沒有設定會使用標題替代</b> -->
              </label>
            </div>
            <div class="col-lg-12">
              <span class="sTitle">SEO-DesCription</span>
              <label class="textType col-lg-12">
                <textarea v-model="param_putSeoMange.desCription"></textarea>
                <b class="remind">沒有設定會使用標題替代</b>
              </label>
            </div>
            <div class="col-lg-12">
              <span class="sTitle">
                SEO-Keywords
                <b>請勿輸入"，逗號"</b>
              </span>
              <div class="keywordsBox">
                <template v-for="(item, i) in param_putSeoMange.keywords">
                  <label class="textType">
                    <input
                      type="text"
                      class="keywords"
                      v-model="param_putSeoMange.keywords[i]"
                    />
                  </label>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
    <div class="btnBox editBtn">
      <button type="submit" title="儲存" class="btn green save" @click="send()">
        <SvgImg name="save"></SvgImg>儲存
      </button>
    </div>
  </div>
</template>
