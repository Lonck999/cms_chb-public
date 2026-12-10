<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { usePreview } from "@/stores/Preview";
import { useStructure } from "@/stores/Structure";
import { useCommonData } from "@/stores/common";
import UnitContentModels from "@/views/Preview/UnitContentModels.vue";
import { customAlphabet } from 'nanoid'

import ShowSvg from "@/components/Svg.vue";

import DOMPurify from 'dompurify';

const store_common = useCommonData();
const store_preview = usePreview();
const store_structure = useStructure();
const { dataBox, temporaryTtorageData } = storeToRefs(store_preview);
const { preview_param_get, preview_data_get } = storeToRefs(store_structure);
const { dropdown_shareholderType, dropdown_programModelPath, programModelId } =
  storeToRefs(store_common);
const { getDropdownShareholderType, getDropdownProgramModelPath } =
  store_common;
const { getMenu, getTemporaryTtorage, deleteTemporaryTtorage } = store_preview;
const { getUnitPreview } = store_structure;

const preType = ref();
const preData = ref();
const preFileData = ref();
const preLvData = ref();
const bread = ref([]);
const language = ref(0);
const contentModelsData = ref({
  cn: [],
  eng: [],
});
const tabData = ref({
  cn: [],
  eng: [],
});
const imgPath = ref("");
const nanoid = customAlphabet('1234567890', 10)

// 允許 iframe，並限制 src 只接受 YouTube embed
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'IFRAME') {
    const src = node.getAttribute('src') || ''
    // 僅允許 YouTube/embed 或 YouTube-nocookie/embed
    const ok = /^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\//i.test(src)
    if (!ok) {
      // 砍掉不是我們允許的 iframe
      node.parentNode && node.parentNode.removeChild(node)
      return
    }
    // 清掉不必要或危險屬性，只留需要的
    // （你可依需求再加 title、referrerpolicy 等）
    ;['sandbox'].forEach((attr) => node.removeAttribute(attr))
  }

  // 把 CKEditor 為響應式外框打的 inline style 移除，改掛 class
  // if (node.tagName === 'DIV' && node.hasAttribute('style')) {
  //   const styleStr = node.getAttribute('style') || ''
  //   // 粗略判斷：CKEditor 產的包裹容器（有 position、padding-bottom、height:0）
  //   if (/position\s*:\s*relative/i.test(styleStr) && /padding-bottom/i.test(styleStr)) {
  //     node.removeAttribute('style')
  //     // 加上我們自己的類名（下一段 CSS 會處理）
  //     node.classList.add('video-embed')
  //   } else if (/position\s*:\s*absolute/i.test(styleStr) && /width\s*:\s*100%/i.test(styleStr)) {
  //     node.removeAttribute('style')
  //     node.classList.add('video-embed__inner')
  //   }
  // }

  // 安全性：target="_blank" 一律補 rel
  if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
    const rel = (node.getAttribute('rel') || '').toLowerCase()
    const needed = ['noopener', 'noreferrer']
    needed.forEach(flag => {
      if (!rel.includes(flag)) node.setAttribute('rel', (rel ? rel + ' ' : '') + flag)
    })
  }
})

// 實際呼叫時的選項：允許 iframe 與必要屬性，但禁用 style / 事件屬性
const SANITIZE_OPTIONS = {
  ADD_TAGS: ['iframe'],
  ADD_ATTR: ['allow','allowfullscreen','frameborder','src','title'],
  // FORBID_ATTR: ['style', /^on/i],
}

onMounted(async () => {
  preType.value = JSON.parse(localStorage.getItem("previewType")); // 1 => 永續執行成效; 2 => 網站內容管理

  if (preType.value === 1) {
    programModelId.value = 20;
    preData.value = JSON.parse(localStorage.getItem("previewData"));

    await Promise.all([getMenu(), getDropdownProgramModelPath()]);
  } else {
    const id = JSON.parse(localStorage.getItem("previewDataId"));
    await Promise.all([getMenu(), getTemporaryTtorage(parseInt(id))]);
    const str = temporaryTtorageData.value;
    preData.value = JSON.parse(str);
  }

  language.value =
    JSON.parse(localStorage.getItem("previewLanguage")) === "ENG" ? 1 : 0;
  // preData.value = JSON.parse(localStorage.getItem("previewData"));
  preFileData.value = JSON.parse(localStorage.getItem("previewFileData"));
  preLvData.value = JSON.parse(localStorage.getItem("lvData"));
  // console.log(preLvData.value)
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
      bread.value.at(-1).text_CN = preData?.value?.path_CN?.split("/")[1];
      bread.value.at(-1).text_ENG = preData?.value?.path_ENG?.split("/")[1];
    }
  }

  preview_param_get.value.unitParentId = null;

  imgPath.value = await findBanner(preData.value);

  if (preType.value === 1) {
    bread.value = [];
    dropdown_programModelPath.value.path_CN.split("/").forEach((item) => {
      bread.value.push({
        text_CN: item,
        text_ENG: "",
      });
    });

    dropdown_programModelPath.value.path_ENG
      .split("/")
      .forEach((item, id) => (bread.value[id].text_ENG = item));

    imgPath.value = dropdown_programModelPath.value.filePath;
  }

  if (preData.value.contentModel === "02") {
    unitContentDetail();
  }
});

// 內容排版
const unitContentDetail = () => {
  tabData.value = {
    cn: [],
    eng: [],
  };
  contentModelsData.value = {
    cn: [],
    eng: [],
  };

  const tableFiveFormat = (orgData, isList) => {
    orgData.forEach((trData, trIndex, fullTrData) => {
      const link = isList ? "modelBulletTableTds" : "modelTableTds";
      if (trData[link][0].tdValue) {
        let plus = false;
        let res = fullTrData
          .slice(trIndex + 1, fullTrData.length)
          .findIndex((fullTrDataItem, fullTrDataIndex, sliceFullData) => {
            if (fullTrDataItem[link][0].tdValue) {
              return fullTrDataItem[link][0].tdValue;
            } else if (
              !fullTrDataItem[link][0].tdValue &&
              fullTrDataIndex + 1 === sliceFullData?.length
            ) {
              plus = true;
              return (
                !fullTrDataItem[link][0].tdValue &&
                fullTrDataIndex + 1 === sliceFullData?.length
              );
            }
          });
        res += plus ? 2 : 1;
        trData.spanIndex = res;
      }
    });
    return orgData;
  };

  const contentFactory = (data, lan) => {
    // 1. 分解資料
    const sortData = [];
    for (let i in data) {
      // 2. 標記類型
      switch (i) {
        case "modelBullets": // 清單模組
          const formatDataType = (content) => {
            //整理內層資料，依照sort排序，方便跑v-for
            const formatItem = [];
            content?.forEach((secItem, index) => {
              formatItem.push(new Map());
              for (let i in secItem) {
                if (Array.isArray(secItem[i]) && i !== "formatData") {
                  secItem[i].forEach((breakSecItem, breakSecItemIndex) => {
                    switch (i) {
                      case "modelBulletContents":
                        breakSecItem.bulletContentType = "01";
                        break;
                      case "modelBulletFiles":
                        breakSecItem.bulletContentType = "04";
                        break;
                      case "modelBulletImgs":
                        breakSecItem.bulletContentType = "06";
                        break;
                      case "modelBulletLinks":
                        breakSecItem.bulletContentType = "07";
                        break;
                      case "modelBulletTables":
                        breakSecItem.bulletContentType = "08";
                        if (breakSecItem.tableType === "5") {
                          breakSecItem.modelBulletTableTrs = tableFiveFormat(
                            JSON.parse(
                              JSON.stringify(breakSecItem.modelBulletTableTrs)
                            ),
                            true
                          );
                        }
                        if (breakSecItem.tableType === "4") {
                          breakSecItem.modelBulletTableTrs = tableFiveFormat(
                            JSON.parse(
                              JSON.stringify(breakSecItem.modelBulletTableTrs)
                            ),
                            true
                          );
                        }
                        break;
                      default:
                        break;
                    }
                    if (secItem.bulletType) {
                      breakSecItem.bulletType = secItem.bulletType;
                    }

                    if (formatItem[index].get(breakSecItem.bulletGroupId)) {
                      formatItem[index].set(breakSecItem.bulletGroupId, [
                        ...formatItem[index].get(breakSecItem.bulletGroupId),
                        breakSecItem,
                      ]);
                    } else {
                      formatItem[index].set(breakSecItem.bulletGroupId, [
                        breakSecItem,
                      ]);
                    }

                    if (breakSecItemIndex + 1 === secItem[i].length) {
                      formatItem[index].set(
                        breakSecItem.bulletGroupId,
                        formatItem[index]
                          .get(breakSecItem.bulletGroupId)
                          .sort((a, b) => a.sort - b.sort)
                      );
                    }
                  });
                }
              }
            });

            return formatItem.sort((a, b) => a.sort - b.sort);
          };

          const judgeSecond = (listData, isThird) => {
            // 檢測是否有第二層資料 => 現今版本為生成第二層formatData用
            for (let i in listData) {
              if (Array.isArray(listData[i]) && i !== "formatData") {
                listData[i].forEach((item) => {
                  if (item.modelBulletContentId || item.sort) {
                    if (!isThird) {
                      item.formatData = formatDataType(item.modelSubBullet);
                      if (item.modelSubBullet) {
                        item.modelSubBullet.forEach((triData, triId) => {
                          judgeSecond(triData, true);
                        });
                      }
                    } else {
                      item.formatData = formatDataType(item.modelSubBullet);
                    }
                  }
                });
              }
            }
            return listData;
          };

          data[i].forEach((item, index) => {
            item.type = "01";
            item.formatData = formatDataType(data[i])[index];
            sortData.push(judgeSecond(item));
          });

          break;
        case "modelCollapses": // 圖文收合
          const rwdDataFactory = (orgData, value) => {
            let res = [];
            let count = 0;
            orgData.forEach((item) => {
              // 沒有id的話暫時先給一個，避免渲染出錯。
              if (!item?.modelCollapseSectionId) {
                item.modelCollapseSectionId = nanoid();
              }
              res[count] ? res[count].push(item) : (res[count] = [item]);
              if (res[count].length === value) {
                count++;
              }
            });
            return res;
          };

          data[i].forEach((item) => {
            item.modelCollapseSections?.forEach((first) => {
              let formatContents = [];
              let count = 0;
              first?.modelCollapseSubContents.forEach((sec, secIndex) => {
                if (formatContents[count]) {
                  formatContents[count].push(sec);
                  if (formatContents[count].length === 2) {
                    count++;
                  }
                } else {
                  formatContents.push([sec]);
                }
              });
              first.formatModelCollapseSubContents = formatContents;
            });
            item.type = "02";
            const rwdData = {
              four: rwdDataFactory(
                JSON.parse(JSON.stringify(item.modelCollapseSections)),
                4
              ),
              three: rwdDataFactory(
                JSON.parse(JSON.stringify(item.modelCollapseSections)),
                3
              ),
              two: rwdDataFactory(
                JSON.parse(JSON.stringify(item.modelCollapseSections)),
                2
              ),
              one: rwdDataFactory(
                JSON.parse(JSON.stringify(item.modelCollapseSections)),
                1
              ),
            };
            item.rwdData = rwdData;
            sortData.push(item);
          });
          break;
        case "modelContents": // 內容模組
          data[i].forEach((item) => {
            item.type = "03";
            sortData.push(item);
          });
          break;
        case "modelFiles": // 文件下載
          data[i].forEach((item) => {
            item.type = "04";
            sortData.push(item);
          });
          break;
        case "modelImgWords": // 圖文模組
          data[i].forEach((item) => {
            item.type = "05";
            sortData.push(item);
          });
          break;
        case "modelImgs": // 圖片模組
          data[i].forEach((item) => {
            item.type = "06";
            sortData.push(item);
          });
          break;
        case "modelLinks": // 連結模組
          data[i].forEach((item) => {
            item.type = "07";
            sortData.push(item);
          });
          break;
        case "modelTables": // 表格模組
          data[i].forEach((item) => {
            item.type = "08";
            if (item.tableType === "5") {
              item.modelTableTrs = tableFiveFormat(
                JSON.parse(JSON.stringify(item.modelTableTrs)),
                false
              );
            }
            if (item.tableType === "4") {
              item.modelTableTrs = tableFiveFormat(
                JSON.parse(JSON.stringify(item.modelTableTrs)),
                false
              );
            }
            sortData.push(item);
          });
          break;
        case "modelTitles": // 標題模組
          data[i].forEach((item) => {
            item.type = "09";
            sortData.push(item);
          });
          break;
        default:
          break;
      }
    }

    // 3. 排序
    if (lan === "CN") {
      contentModelsData.value.cn.push(sortData.sort((a, b) => a.sort - b.sort));
    } else {
      contentModelsData.value.eng.push(
        sortData.sort((a, b) => a.sort - b.sort)
      );
    }
  };

  // 判斷資料有無內容 & 語言
  // console.log(preData.value)
  preData.value.unitContentModels.forEach((item) => {
    if (item) {
      if (item.lang === "CN") {
        if (item.tabPageName) {
          tabData.value.cn.push({
            title: item.tabPageName,
            sort: item.sort,
          });
        }
        contentFactory(item, "CN");
      } else {
        if (item.tabPageName) {
          tabData.value.eng.push({
            title: item.tabPageName,
            sort: item.sort,
          });
        }
        contentFactory(item, "ENG");
      }
    }
  });

  // 排序頁籤資料
  tabData.value.cn.sort((a, b) => a.sort - b.sort);
  tabData.value.eng.sort((a, b) => a.sort - b.sort);
};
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

const cleanFormat = (data) => {
  return DOMPurify.sanitize(data,SANITIZE_OPTIONS);
}
</script>

<template>
  <div class="previewBox preview" :class="{ EN: language === 1 }">
    <header :class="{ EN: language === 1 }">
      <h1>
        <a href="javascript:;"><img src="@/assets/images/preview/Logo.webp" /></a>
      </h1>
      <div class="menuBox">
        <div class="sLink">
          <label><button type="button" :class="{ focus: language === 0 }" @click="language = 0">
              中
            </button></label>
          <label><button type="button" :class="{ focus: language === 1 }" @click="language = 1">
              EN
            </button></label>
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
                    <img src="@/assets/images/preview/search.svg" alt="" width="24" height="24" />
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
      <img src="@/assets/images/preview/top_bg.png" alt="background" class="bg" />
      <div class="InBanner" :style="{ 'background-image': `url(${imgPath})` }">
        <p>
          {{
            language === 0 ? bread?.at(-1)?.text_CN : bread?.at(-1)?.text_ENG
          }}
        </p>
      </div>
      <div class="boxContent">
        <div class="breadArea">
          <a href="javascript:;">
            <ShowSvg name="breadHome"></ShowSvg>
          </a>
          <template v-for="(item, index) in bread">
            <span>/</span>
            <template v-if="index == bread.length - 1">
              <b>{{
                language === 0 ? item?.text_CN : item?.text_ENG
              }}</b></template>
            <template v-else>{{
              language === 0 ? item?.text_CN : item?.text_ENG
            }}</template>
          </template>
        </div>
      </div>
    </div>

    <template v-if="preData?.contentModel === '02'">
      <div>
        <div class="boxContent inBox">
          <div class="guideline" :class="language === 0 ? 'CN' : 'ENG'">
            <UnitContentModels :language="language" :contentData="contentModelsData" :tabData="tabData"
              :isTabPage="preData?.isTabPage"></UnitContentModels>
            <!-- <div class="btnBox row develop">
              <a
                href="javascript:;"
                class="btn roundType"
                :title="language === 0 ? '返回' : 'Back'"
                >{{ language === 0 ? "返回" : "Back" }}</a
              >
            </div> -->
          </div>
        </div>
      </div>
    </template>
    <template v-else-if="preData?.contentModel === '01'">
      <div class="inMainCss">
        <div class="boxContent inBox">
          <div class="guideline inEdit" :class="language === 0 ? 'CN' : 'ENG'" v-html="cleanFormat(language === 0
            ? preData?.unitContent_CN
            : preData?.unitContent_ENG
          )"></div>
        </div>
      </div>
    </template>
    <template v-else>
      <div>
        <div class="boxContent inBox">
          <p class="updateDate" v-if="preData?.date" :class="{ EN: language === 1 }">
            {{ language === 0 ? "發布日期 : " : "UpdateDate : "
            }}{{ preData?.date?.split("T")[0] }}
          </p>
          <div class="guideline sp" :class="language === 0 ? 'CN' : 'ENG'"
            v-html="cleanFormat(language === 0 ? preData?.content_CN : preData?.content_ENG)"></div>
        </div>
      </div>
    </template>
    <footer>
      <div class="footerMain boxContent">
        <ul class="markBox">
          <li class="logo_f">
            <a href="javascript:;">
              <img src="@/assets/images/preview/Logo.webp" alt="logo" width="800" height="116" />
            </a>
          </li>
          <li class="cdicLogo">
            <img src="@/assets/images/preview/cdic.webp" alt="cdicLogo" width="45" height="45" />
          </li>
        </ul>
        <div class="connectBox">
          <ul class="communityBox">
            <li class="title">
              {{ language === 0 ? "本行社群媒體" : "Social Media" }}
            </li>
            <li class="line"></li>
            <li class="connect_facebook">
              <a href="javascript:;" :title="language === 0
                ? '彰化銀行柴寶旺旺來臉書粉絲團(另開視窗)'
                : 'FaceBook(Open Another Window)'
                " target="_blank">
                <b>
                  <img src="@/assets/images/preview/fb.webp" alt="facebook" width="30" height="30" />
                  <img class="hover" src="@/assets/images/preview/fb_h.webp" alt="facebook" width="30" height="30" />
                </b>
              </a>
            </li>
            <li class="connect_youtube">
              <a href="javascript:;" :title="language === 0
                ? 'Youtube影音頻道(另開視窗)'
                : 'Youtube(Open Another Window)'
                " target="_blank">
                <b>
                  <img src="@/assets/images/preview/yt.webp" alt="youtube" width="30" height="30" />
                  <img class="hover" src="@/assets/images/preview/yt_h.webp" alt="youtube" width="30" height="30" />
                </b>
              </a>
            </li>
            <li class="connect_line">
              <a href="javascript:;" :title="language === 0
                ? '彰化銀行Line(另開視窗)'
                : 'Line(Open Another Window)'
                " target="_blank">
                <b>
                  <img src="@/assets/images/preview/line.webp" alt="line" width="30" height="30" />
                  <img class="hover" src="@/assets/images/preview/line_h.webp" alt="line" width="30" height="30" />
                </b>
              </a>
            </li>
            <li class="connect_instagram">
              <a href="javascript:;" :title="language === 0
                ? '彰化銀行柴寶旺旺來instagram(另開視窗)'
                : 'Instagram(Open Another Window)'
                " target="_blank">
                <b>
                  <img src="@/assets/images/preview/ins.webp" alt="instagram" width="30" height="30" />
                  <img class="hover" src="@/assets/images/preview/ins_h.webp" alt="instagram" width="30" height="30" />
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
            <img src="@/assets/images/preview/Logo.webp" width="800" height="116" alt="logo" />
          </a>
        </li>
        <li class="cdicLogo">
          <img src="@/assets/images/preview/cdic.webp" width="36" height="36" alt="cdicLogo" />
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
