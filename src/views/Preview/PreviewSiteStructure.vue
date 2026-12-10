<script setup>
import { ref, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { usePreview } from "@/stores/Preview";
import { useStructure } from "@/stores/Structure";
import { useCommonData } from "@/stores/common";
import UnitContentModels from "@/views/Preview/UnitContentModels.vue";

import ShowSvg from "@/components/Svg.vue";

const store_common = useCommonData();
const store_preview = usePreview();
const store_structure = useStructure();
const { dataBox } = storeToRefs(store_preview);
const { preview_param_get, preview_data_get } = storeToRefs(store_structure);
const { dropdown_shareholderType, dropdown_programModelPath, programModelId } =
  storeToRefs(store_common);
const { getDropdownShareholderType, getDropdownProgramModelPath } =
  store_common;
const { getMenu } = store_preview;
const { getUnitPreview } = store_structure;

const preType = ref();
const preData = ref();
const preLvData = ref();
const preFileData = ref();
const bread = ref([]);
const language = ref(0);
const imgPath = ref("");

onMounted(async () => {
  await Promise.all([getMenu()]);

  preData.value = JSON.parse(localStorage.getItem("previewData"));
  preLvData.value = JSON.parse(localStorage.getItem("lvData"));
  preFileData.value = JSON.parse(localStorage.getItem("previewFileData"));

  preLvData.value.forEach((item) => {
    if (
      item.data.find((secItem) =>
        item.current === 0 ? true : secItem.value === item.current
      )
    ) {
      bread.value.push(
        item.data.find((secItem) =>
          item.current === 0 ? true : secItem.value === item.current
        )
      );
    } else {
      bread.value.push({
        text_CN: "",
        text_ENG: "",
      });
    }
  });

  if (bread.value.length > 0) {
    if (bread.value.at(-1)) {
      bread.value.at(-1).text_CN = preData?.value?.unitName_CN
      bread.value.at(-1).text_ENG = preData?.value?.unitName_ENG
    }
  }

  preview_param_get.value.unitParentId = null;

  if(preFileData.value.unitImageFile.filePath){
    imgPath.value = preFileData.value.unitImageFile.filePath
  }else{
    imgPath.value = await findBanner(preData.value);
  }
});


// 尋找Banner圖
const findBanner = async (data) => {
  preview_param_get.value.UnitParentId = data.unitParentId;
  await getUnitPreview();
  if (preview_data_get.value.info?.unitImageFile?.filePath) {
    return preview_data_get.value.info?.unitImageFile?.filePath;
  } else {
    findBanner(preview_data_get.value);
  }
};
</script>

<template>
  <div class="previewBox preview" :class="{ EN: language === 1 }">
    <header :class="{ EN: language === 1 }">
      <h1>
        <a href="javascript:;"
          ><img src="@/assets/images/preview/Logo.webp"
        /></a>
      </h1>
      <div class="menuBox">
        <div class="sLink">
          <label
            ><button
              type="button"
              :class="{ focus: language === 0 }"
              @click="language = 0"
            >
              中
            </button></label
          >
          <label
            ><button
              type="button"
              :class="{ focus: language === 1 }"
              @click="language = 1"
            >
              EN
            </button></label
          >
          <a href="javascript:;" class="sitemap">{{
            language === 0 ? "官網首頁" : "Official website"
          }}</a>
          <b>|</b>
          <a href="javascript:;" class="sitemap">{{
            language === 0 ? "網站地圖" : "Sitemap"
          }}</a>
        </div>
        <div class="menu">
          <nav>
            <ul>
              <template v-for="data in dataBox.menu">
                <li>
                  <a href="javascript:;">
                    <span>{{
                      language === 0 ? data.unitName_CN : data.unitName_ENG
                    }}</span>
                  </a>
                </li>
              </template>
              <li>
                <div class="searchModule">
                  <p>
                    <img
                      src="@/assets/images/preview/search.svg"
                      alt=""
                      width="24"
                      height="24"
                    />
                  </p>
                </div>
              </li>
            </ul>
          </nav>
        </div>
      </div>
      <a href="javascript:;" class="hamburger">
        <span class="l1"></span><span class="l2"></span><span class="l3"></span>
      </a>
    </header>

    <div class="InHeader">
      <img
        src="@/assets/images/preview/top_bg.png"
        alt="background"
        class="bg"
      />
      <div class="InBanner" :style="{ 'background-image': `url(${imgPath})` }">
        <p>
          {{
            language === 0 ? bread?.at(-1)?.text_CN : bread?.at(-1)?.text_ENG
          }}
        </p>
      </div>
      <div class="boxContent">
        <div class="breadArea">
          <a href="javascript:;"><ShowSvg name="breadHome"></ShowSvg></a>
          <template v-for="(item, index) in bread">
            <span>/</span>
            <template v-if="index == bread.length - 1">
              <b>{{
                language === 0 ? item?.text_CN : item?.text_ENG
              }}</b></template
            >
            <template v-else>{{
              language === 0 ? item?.text_CN : item?.text_ENG
            }}</template>
          </template>
        </div>
      </div>
    </div>

      <div>
        <div class="boxContent inBox">
          <div class="guideline" :class="language === 0 ? 'CN' : 'ENG'">

          </div>
        </div>
      </div>

    <footer>
      <div class="footerMain boxContent">
        <ul class="markBox">
          <li class="logo_f">
            <a href="javascript:;">
              <img
                src="@/assets/images/preview/Logo.webp"
                alt="logo"
                width="800"
                height="116"
              />
            </a>
          </li>
          <li class="cdicLogo">
            <img
              src="@/assets/images/preview/cdic.webp"
              alt="cdicLogo"
              width="45"
              height="45"
            />
          </li>
        </ul>
        <div class="connectBox">
          <ul class="communityBox">
            <li class="title">
              {{ language === 0 ? "本行社群媒體" : "Social Media" }}
            </li>
            <li class="line"></li>
            <li class="connect_facebook">
              <a
                href="javascript:;"
                :title="
                  language === 0
                    ? '彰化銀行柴寶旺旺來臉書粉絲團(另開視窗)'
                    : 'FaceBook(Open Another Window)'
                "
                target="_blank"
              >
                <b>
                  <img
                    src="@/assets/images/preview/fb.webp"
                    alt="facebook"
                    width="30"
                    height="30"
                  />
                  <img
                    class="hover"
                    src="@/assets/images/preview/fb_h.webp"
                    alt="facebook"
                    width="30"
                    height="30"
                  />
                </b>
              </a>
            </li>
            <li class="connect_youtube">
              <a
                href="javascript:;"
                :title="
                  language === 0
                    ? 'Youtube影音頻道(另開視窗)'
                    : 'Youtube(Open Another Window)'
                "
                target="_blank"
              >
                <b>
                  <img
                    src="@/assets/images/preview/yt.webp"
                    alt="youtube"
                    width="30"
                    height="30"
                  />
                  <img
                    class="hover"
                    src="@/assets/images/preview/yt_h.webp"
                    alt="youtube"
                    width="30"
                    height="30"
                  />
                </b>
              </a>
            </li>
            <li class="connect_line">
              <a
                href="javascript:;"
                :title="
                  language === 0
                    ? '彰化銀行Line(另開視窗)'
                    : 'Line(Open Another Window)'
                "
                target="_blank"
              >
                <b>
                  <img
                    src="@/assets/images/preview/line.webp"
                    alt="line"
                    width="30"
                    height="30"
                  />
                  <img
                    class="hover"
                    src="@/assets/images/preview/line_h.webp"
                    alt="line"
                    width="30"
                    height="30"
                  />
                </b>
              </a>
            </li>
            <li class="connect_instagram">
              <a
                href="javascript:;"
                :title="
                  language === 0
                    ? '彰化銀行柴寶旺旺來instagram(另開視窗)'
                    : 'Instagram(Open Another Window)'
                "
                target="_blank"
              >
                <b>
                  <img
                    src="@/assets/images/preview/ins.webp"
                    alt="instagram"
                    width="30"
                    height="30"
                  />
                  <img
                    class="hover"
                    src="@/assets/images/preview/ins_h.webp"
                    alt="instagram"
                    width="30"
                    height="30"
                  />
                </b>
              </a>
            </li>
          </ul>
          <ul class="telBox">
            <li>
              <p class="title">
                {{
                  language === 0
                    ? "客服中心單一代表號(24小時)"
                    : "Customer Service (24 hours)"
                }}
              </p>
              <p class="number">
                {{ language === 0 ? "412-2222" : "+886-412-2222" }}
              </p>
            </li>
            <li>
              <p class="title">
                {{ language === 0 ? "手機請撥" : "Cell Phone" }}
              </p>
              <p class="number">
                {{ language === 0 ? "02-412-2222" : "+886-2-412-2222" }}
              </p>
            </li>
            <li>
              <p class="title">{{ language === 0 ? "限市話" : "Telephone" }}</p>
              <p class="number">0800-365-889</p>
            </li>
          </ul>
        </div>
      </div>
      <ul class="markBox mobile">
        <li class="logo_f">
          <a href="javascript:;">
            <img
              src="@/assets/images/preview/Logo.webp"
              width="800"
              height="116"
              alt="logo"
            />
          </a>
        </li>
        <li class="cdicLogo">
          <img
            src="@/assets/images/preview/cdic.webp"
            width="36"
            height="36"
            alt="cdicLogo"
          />
        </li>
      </ul>
      <div class="copyright">
        {{
          language === 0 ? "© 彰化銀行　版權所有" : "© CHB　All Rights Reserved"
        }}
      </div>
    </footer>
  </div>
</template>

<style lang="scss">
@use "@/assets/style/_preview.scss" as *;
</style>
