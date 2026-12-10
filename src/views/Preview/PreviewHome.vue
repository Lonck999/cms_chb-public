<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { usePreview } from "@/stores/Preview";
import "vue3-carousel/dist/carousel.css";
import { Carousel, Slide, Pagination } from "vue3-carousel";
import { useKeyVisualData } from "@/stores/KeyVisual";

const store_preview = usePreview();
const store = useKeyVisualData();
const { dataBox, postValueCalculateParam, valueCalculate } = storeToRefs(store_preview);
const { data_get, data_getCategory } = storeToRefs(store);

const { getMenu, postValueCalculate } = store_preview;
const { getBanner, getBannerCategory, intParamGetCategory } = store;

const preType = ref();
const preData = ref();
const preFileData = ref();
const language = ref(0);
const bannerC = ref(1);
const isOpen = ref([]);
const bannerData = ref({});
const windowWidth = ref(window.innerWidth);

onUnmounted(() => {
  intParamGetCategory();
});

onMounted(async () => {
  await Promise.all([getMenu(), getBanner(), getBannerCategory()]);
  preType.value = JSON.parse(localStorage.getItem("previewType")); // 1 => 永續執行成效; 2 => 網站內容管理
  preData.value = JSON.parse(localStorage.getItem("previewData"));
  preFileData.value = JSON.parse(localStorage.getItem("previewFileData"));

  postValueCalculateParam.value.value = preData.value.valueOne
  await postValueCalculate()
  preData.value.valueOne_ENG = valueCalculate.value

  window.addEventListener("resize", () => {
    windowWidth.value = window.innerWidth;
  });

  data_getCategory.value.infos = data_getCategory.value.infos.filter(
    (item) => item.isEnable
  );
  data_getCategory.value.infos.forEach(() => isOpen.value.push(false));

  data_get.value.infos.forEach((item) => {
    if (
      data_getCategory.value.infos.find(
        (filItem) => filItem.keyVisualCategoryId === item.keyVisualCategoryId
      )
    ) {
      if (bannerData.value[item.keyVisualCategoryId]) {
        bannerData.value[item.keyVisualCategoryId].push(item);
      } else {
        bannerData.value[item.keyVisualCategoryId] = [item];
      }
    }
  });

  bannerC.value = data_getCategory.value.infos[0].keyVisualCategoryId

});

const bannerClickEvent = (id, data) => {
  const event = () => {
    bannerC.value = data.keyVisualCategoryId;

    if (windowWidth.value > 1023) {
      const firstData = data_getCategory.value.infos[0];
      const newData = data_getCategory.value.infos[id - 1];
      data_getCategory.value.infos.splice(id - 1, 1);
      data_getCategory.value.infos.splice(firstData, 1);
      data_getCategory.value.infos.push(firstData);
      data_getCategory.value.infos.unshift(newData);
    }
  };

  if (windowWidth.value > 1023) id !== 1 ? event() : null;
  else event();
};

const slideEndEvent = () => {
  document
    .querySelector(".carousel__pagination-button")
    .classList.remove("animation");
  document
    .querySelector(".carousel__pagination-button--active")
    .classList.add("animation");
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

    <main :class="{ EN: language === 1 }">
      <div class="indexBox">
        <Transition>
          <div class="bannerArea">
            <p class="newLine-1"></p>
            <p class="newLine-2"></p>
            <img
              src="@/assets/images/preview/index/line-1.webp"
              alt="animationItem"
              class="line line-1"
              width="285"
              height="402"
            />
            <img
              src="@/assets/images/preview/index/line-2.webp"
              alt="animationItem"
              class="line line-2"
              width="296"
              height="465"
            />
            <img
              class="indexDelta"
              src="@/assets/images/preview/index/indexDelta.webp"
              alt="decorate"
              width="137"
              height="548"
            />
            <div class="textArea">
              <p class="indexTitle">
                {{
                  language === 0
                    ? preData?.areaOneTitleOne_CN
                    : preData?.areaOneTitleOne_ENG
                }}
              </p>
              <p class="indexTitle">
                {{
                  language === 0
                    ? preData?.areaOneTitleTwo_CN
                    : preData?.areaOneTitleTwo_ENG
                }}
              </p>
              <p class="indexSubTitle">
                {{
                  language === 0
                    ? preData?.areaOneSubTitle_CN
                    : preData?.areaOneSubTitle_ENG
                }}
              </p>
            </div>
            <div class="bannerBox">
              <div
                class="bannerMain"
                :class="{
                  stopScroll: bannerData[bannerC]?.length <= 1,
                }"
              >
                <template v-for="(data, id) in bannerData" :key="id">
                  <carousel
                    v-if="bannerC == data[0].keyVisualCategoryId"
                    :autoplay="data?.length <= 1 ? 0 : 5000"
                    :wrapAround="data?.length > 1"
                    :transition="500"
                    @slide-end="slideEndEvent"
                    :mouseDrag="data?.length > 1"
                  >
                    <slide v-for="(slide, slideId) in data" :key="slideId">
                      <div class="bannerContent">
                        <a
                          :href="slide.keyVisualPath"
                          :target="slide.linkMode ? '_blank' : '_self'"
                          class="img"
                          v-if="slide.keyVisualPath"
                        >
                          <img
                            :src="slide.file_PC?.filePath"
                            alt="banner"
                            width="800"
                            height="400"
                            v-if="windowWidth > 1024"
                          />
                          <img
                            :src="
                              slide.file_Mobile?.filePath
                                ? slide.file_Mobile?.filePath
                                : slide.file_PC?.filePath
                            "
                            alt="banner"
                            width="800"
                            height="400"
                            v-else
                          />
                        </a>
                        <p class="img" v-else>
                          <img
                            :src="slide.file_PC?.filePath"
                            alt="banner"
                            width="800"
                            height="400"
                            v-if="windowWidth > 1024"
                          />
                          <img
                            :src="
                              slide.file_Mobile?.filePath
                                ? slide.file_Mobile?.filePath
                                : slide.file_PC?.filePath
                            "
                            alt="banner"
                            width="800"
                            height="400"
                            v-else
                          />
                        </p>
                        <p class="text" :class="{ open: isOpen[id] }">
                          {{
                            language == 0
                              ? slide?.keyVisualTitle_CN
                              : slide?.keyVisualTitle_ENG
                          }}
                        </p>
                        <a
                          href="javascript:;"
                          title="open"
                          :class="{ focus: isOpen[id] }"
                          @click="isOpen[id] = !isOpen[id]"
                          ><img
                            src="@/assets/images/preview/tarrow_b.svg"
                            alt="openBtn"
                            width="16"
                            height="16"
                        /></a>
                      </div>
                    </slide>
                    <template #addons>
                      <pagination />
                    </template>
                  </carousel>
                </template>
              </div>
              <ul class="bannerControl">
                <template v-for="(data, id) in data_getCategory.infos">
                  <li
                    :class="{
                      focus: windowWidth > 1023 ? id === 0 : bannerC === id + 1,
                    }"
                  >
                    <p class="title" @click="bannerClickEvent(id + 1, data)">
                      {{ language === 0 ? data.title_CN : data.title_ENG }}
                    </p>
                  </li>
                </template>
              </ul>
            </div>
            <img
              class="floatText"
              src="@/assets/images/preview/index/floatText.webp"
              alt="decorateText"
              width="215"
              height="80"
            />
          </div>
        </Transition>
        <div class="statisticsArea">
          <img
            src="@/assets/images/preview/index/line-3.webp"
            alt="animationItem"
            class="line line-3"
            width="205"
            height="380"
          />
          <div class="statisticsMain">
            <ul class="statisticsBox">
              <li>
                <p class="title">
                  {{
                    language === 0
                      ? preData?.titleOne_CN
                      : preData?.titleOne_ENG
                  }}
                </p>
                <p class="text">
                  <span>{{
                    language === 0 ? preData?.valueOne : preData?.valueOne_ENG
                  }}</span>
                  <b>{{
                    language === 0 ? preData?.unitOne_CN : preData?.unitOne_ENG
                  }}</b>
                </p>
              </li>
              <li>
                <p class="title">
                  {{
                    language === 0
                      ? preData?.titleThree_CN
                      : preData?.titleThree_ENG
                  }}
                </p>
                <p class="text">
                  <span>{{
                    language === 0
                      ? preData?.valueThree
                      : preData?.valueThree
                  }}</span>
                  <b>{{
                    language === 0
                      ? preData?.unitThree_CN
                      : preData?.unitThree_ENG
                  }}</b>
                </p>
              </li>
              <li>
                <p class="title">
                  {{
                    language === 0
                      ? preData?.titleTwo_CN
                      : preData?.titleTwo_ENG
                  }}
                </p>
                <p class="text">
                  <span>{{
                    language === 0 ? preData?.valueTwo : preData?.valueTwo
                  }}</span>
                  <b>{{
                    language === 0 ? preData?.unitTwo_CN : preData?.unitTwo_ENG
                  }}</b>
                </p>
              </li>
            </ul>
            <p class="hintText">
              {{
                language === 0
                  ? `資料年度 ${preData?.year}年`
                  : `As of end ${preData?.year}`
              }}
            </p>
          </div>
        </div>
      </div>
      <div class="philosophyArea mainArea">
        <div class="philosophyMain boxContent">
          <div class="area">
            <div class="philosophyBox">
              <div class="fontBox">
                <h3 class="hasLine">
                  {{ language === 0 ? "經營理念" : "Operating Concepts" }}
                </h3>
                <p class="text">
                  {{
                    language === 0
                      ? preData?.areaTwoTitleOne_CN
                      : preData?.areaTwoTitleOne_ENG
                  }}
                </p>
                <p>
                  {{
                    language === 0
                      ? preData?.areaTwoSubTitle_CN
                      : preData?.areaTwoSubTitle_ENG
                  }}
                </p>
              </div>
              <a href="javascript:;" class="card blue" title="READ MORE">
                <div class="cardImgBox">
                  <img
                    width="174"
                    height="146"
                    :src="preFileData?.chairmansWordFile.filePath"
                    :alt="
                      language === 0
                        ? preData?.chairmansWord_CN
                        : preData?.chairmansWord_ENG
                    "
                  />
                </div>
                <div class="cardInfo">
                  <h4 class="hasLine">
                    {{
                      language === 0
                        ? preData?.visionTwo_CN
                        : preData?.visionTwo_ENG
                    }}
                  </h4>
                  <p class="content">
                    {{
                      language === 0
                        ? preData?.chairmansWord_CN
                        : preData?.chairmansWord_ENG
                    }}
                  </p>
                  <span class="more">
                    <p>READ MORE</p>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                    >
                      <g
                        id="组_52"
                        data-name="组 52"
                        transform="translate(-613 -1790)"
                      >
                        <g id="right-arrow" transform="translate(514.522 1790)">
                          <g
                            id="组_51"
                            data-name="组 51"
                            transform="translate(101.478)"
                          >
                            <path
                              id="路径_114"
                              data-name="路径 114"
                              d="M109.48,6.454l-6.23-6.23a.767.767,0,0,0-1.083,0l-.459.459a.767.767,0,0,0,0,1.083L106.939,7,101.7,12.235a.768.768,0,0,0,0,1.083l.459.459a.767.767,0,0,0,1.083,0l6.236-6.236a.773.773,0,0,0,0-1.087Z"
                              transform="translate(-101.478)"
                              fill="#b8b8b8"
                            />
                          </g>
                        </g>
                        <rect
                          id="矩形_35"
                          data-name="矩形 35"
                          width="14"
                          height="14"
                          transform="translate(613 1790)"
                          fill="none"
                        />
                      </g>
                    </svg>
                  </span>
                </div>
              </a>
            </div>
            <div class="philosophyBox">
              <a href="javascript:;" class="card green" title="READ MORE">
                <div class="cardImgBox">
                  <img
                    width="174"
                    height="146"
                    :src="preFileData?.sustainabilityReportFile.filePath"
                    :alt="
                      language === 0
                        ? preData?.sustainabilityReport_CN
                        : preData?.sustainabilityReport_ENG
                    "
                  />
                </div>
                <div class="cardInfo">
                  <h4 class="hasLine">
                    {{
                      language === 0
                        ? preData?.visionOne_CN
                        : preData?.visionOne_ENG
                    }}
                  </h4>
                  <p class="content">
                    {{
                      language === 0
                        ? preData?.sustainabilityReport_CN
                        : preData?.sustainabilityReport_ENG
                    }}
                  </p>
                  <span class="more">
                    <p>READ MORE</p>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                    >
                      <g
                        id="组_52"
                        data-name="组 52"
                        transform="translate(-613 -1790)"
                      >
                        <g id="right-arrow" transform="translate(514.522 1790)">
                          <g
                            id="组_51"
                            data-name="组 51"
                            transform="translate(101.478)"
                          >
                            <path
                              id="路径_114"
                              data-name="路径 114"
                              d="M109.48,6.454l-6.23-6.23a.767.767,0,0,0-1.083,0l-.459.459a.767.767,0,0,0,0,1.083L106.939,7,101.7,12.235a.768.768,0,0,0,0,1.083l.459.459a.767.767,0,0,0,1.083,0l6.236-6.236a.773.773,0,0,0,0-1.087Z"
                              transform="translate(-101.478)"
                              fill="#b8b8b8"
                            />
                          </g>
                        </g>
                        <rect
                          id="矩形_35"
                          data-name="矩形 35"
                          width="14"
                          height="14"
                          transform="translate(613 1790)"
                          fill="none"
                        />
                      </g>
                    </svg>
                  </span>
                </div>
              </a>
              <a href="javascript:;" class="card red" title="READ MORE">
                <div class="cardImgBox">
                  <img
                    width="174"
                    height="146"
                    :src="preFileData?.honorAndAffirmationFile.filePath"
                    :alt="
                      language === 0
                        ? preData?.honorAndAffirmation_CN
                        : preData?.honorAndAffirmation_ENG
                    "
                  />
                </div>
                <div class="cardInfo">
                  <h4 class="hasLine">
                    {{
                      language === 0
                        ? preData?.visionThree_CN
                        : preData?.visionThree_ENG
                    }}
                  </h4>
                  <p class="content">
                    {{
                      language === 0
                        ? preData?.honorAndAffirmation_CN
                        : preData?.honorAndAffirmation_ENG
                    }}
                  </p>
                  <span class="more">
                    <p>READ MORE</p>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                    >
                      <g
                        id="组_52"
                        data-name="组 52"
                        transform="translate(-613 -1790)"
                      >
                        <g id="right-arrow" transform="translate(514.522 1790)">
                          <g
                            id="组_51"
                            data-name="组 51"
                            transform="translate(101.478)"
                          >
                            <path
                              id="路径_114"
                              data-name="路径 114"
                              d="M109.48,6.454l-6.23-6.23a.767.767,0,0,0-1.083,0l-.459.459a.767.767,0,0,0,0,1.083L106.939,7,101.7,12.235a.768.768,0,0,0,0,1.083l.459.459a.767.767,0,0,0,1.083,0l6.236-6.236a.773.773,0,0,0,0-1.087Z"
                              transform="translate(-101.478)"
                              fill="#b8b8b8"
                            />
                          </g>
                        </g>
                        <rect
                          id="矩形_35"
                          data-name="矩形 35"
                          width="14"
                          height="14"
                          transform="translate(613 1790)"
                          fill="none"
                        />
                      </g>
                    </svg>
                  </span>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style lang="scss">
@use "@/assets/style/_preview.scss" as *;
</style>
