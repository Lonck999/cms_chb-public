<script setup>
import "@/assets/style/edit.scss";
import { useBasicData } from "@/stores";
import SvgImg from "@/components/Svg.vue";
import PicCode from "@/components/PicCode.vue";
const store = useBasicData();
const props = defineProps({
  title: String,
});
store.titleParam.title = props.title;
</script>
<template>
  <div class="Card">
    <form class="editBox" autocomplete="off">
      <div class="row">
        <div class="col-lg-12">
          <label class="textType">
            <span class="sTitle">請輸入舊密碼*</span>
            <input type="text" placeholder="必填" />
          </label>
        </div>
        <div class="col-lg-6">
          <label class="textType">
            <span class="sTitle">請輸入新密碼*</span>
            <input type="text" placeholder="必填" />
          </label>
        </div>
        <div class="col-lg-6">
          <label class="textType">
            <span class="sTitle">請再次請輸入新密碼*</span>
            <input type="text" placeholder="必填" />
          </label>
        </div>
        <div class="col-lg-6 picCode">
          <div>
            <label class="textType">
              <span class="sTitle">驗證碼*</span>
              <input type="text" placeholder="必填" />
              <b class="remind">點選右方圖片可更換驗證碼</b>
            </label>
            <label>
              <span class="sTitle">CODE</span>
              <PicCode ref="checkCodeRef" />
            </label>
          </div>
        </div>
      </div>
    </form>
    <div class="btnBox editBtn">
      <router-link
        :to="{ name: 'BannerList' }"
        title="儲存"
        class="btn green save"
      >
        <SvgImg name="save"></SvgImg>確認修改
      </router-link>
      <router-link
        :to="{ name: 'BannerList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>取消
      </router-link>
    </div>
  </div>
</template>
