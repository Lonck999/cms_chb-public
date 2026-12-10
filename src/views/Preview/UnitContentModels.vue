<script setup>
import { ref, computed, onMounted, nextTick, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import PageTab from "@/views/Preview/PageTab.vue";

import { usePreview } from "@/stores/Preview";

import DOMPurify from 'dompurify';

const props = defineProps({
  language: {
    type: Number,
  },
  contentData: {
    type: Object,
  },
  tabData: {
    type: Object,
  },
  isTabPage: {
    type: Boolean,
  },
});

const store_preview = usePreview();
const { postFileTempParam, fileTempUrl, deleteFileTempParam } =
  storeToRefs(store_preview);
const { getFileTemp, deleteFileTemp } = store_preview;

const language = computed(() => props.language);
const characterSwitch = ref({});
const pageTab = ref(0);
const windowWidth = ref(window.innerWidth);
let resizeEvent;

const quarterEvent = (tabId) => {
  pageTab.value = tabId;
};
const urlTrans = (URL) => {
  const youtubeID = URL.split("/").at(-1).split("=").at(-1);
  return "https://img.youtube.com/vi/" + youtubeID + "/sddefault.jpg";
};
const charterSwitchEvent = async (focusId, target) => {
  characterSwitch.value[focusId] =
    characterSwitch.value[focusId] === target ? -1 : target;
  let res = Array.from(document.querySelectorAll(`#character${target}`)).find(
    (item) => item.offsetTop
  );
  nextTick(() => {
    res.scrollIntoView();
    if (window.innerWidth <= 1024) {
      window.scroll({
        top: window.scrollY - 60,
      });
    }
  });
};
const editFormat = (data) => {
  if (data) {
    // let res = data;
    let res = cleanFormat(data);
    // const loop = () => {
    //   if (res.search(">&nbsp;<") !== -1) {
    //     res = res.replace(">&nbsp;<", "><");
    //     loop();
    //   }
    //   if (res.search(">&amp;nbsp;<") !== -1) {
    //     res = res.replace(">&amp;nbsp;<", "><");
    //     loop();
    //   }
    // };
    // loop();
    res = res.replace(/>&(?:amp;)?nbsp;</g, '><');
    return res;
  } else {
    return null;
  }
};
const judgeRwdTableWidth = (data, id, isList) => {
  if (isList) {
    return data?.modelBulletTableHeads[id]?.thWidthMobile
      ? `${data?.modelBulletTableHeads[id]?.thWidthMobile}%`
      : null;
  } else {
    return data?.modelTableHeads[id]?.thWidthMobile
      ? `${data?.modelTableHeads[1]?.thWidthMobile}%`
      : null;
  }
};
const pdfUrlFormat = async (data) => {
  const urlCreate = async (path) => {
    if (path.fileType !== "pdf") {
      window.open(path.filePath, "_blank");
      return;
    } else if (!path.fileBase64String) {
      window.open(path.filePath, "_blank");
    }

    postFileTempParam.value.fileBase64String = path.fileBase64String;
    postFileTempParam.value.fileName = path.fileName;

    document.querySelector("body").classList.add("play", "load");
    await getFileTemp();
    document.querySelector("body").classList.remove("play", "load");

    sessionStorage.setItem("pdfName", fileTempUrl.value.fileName);

    const windowName = `newWindow${Date.now()}`;
    window.open(fileTempUrl.value.filePath, windowName);
  };

  await deletePDF();
  await urlCreate(data);
};

const deletePDF = async () => {
  if (sessionStorage.getItem("pdfName")) {
    deleteFileTempParam.value.fileName = sessionStorage.getItem("pdfName");
    sessionStorage.removeItem("pdfName");
    document.querySelector("body").classList.add("play", "load");
    await deleteFileTemp();
    document.querySelector("body").classList.remove("play", "load");
  }
};
onUnmounted(() => {
  window.removeEventListener("resize", resizeEvent);
});
onMounted(async () => {
  // console.log(props.contentData)
  await deletePDF();
  resizeEvent = window.addEventListener("resize", () => {
    windowWidth.value = window.innerWidth;
  });
});

const cleanFormat = (data) => {
  return DOMPurify.sanitize(data);
}
</script>
<template>
  <div class="guideline" :class="language === 0 ? 'CN' : 'ENG'">
    <PageTab :language="language" :tabData="tabData" @tabEvent="quarterEvent" v-if="isTabPage"></PageTab>
    <template v-for="(data, id) in language === 0
      ? contentData?.cn[pageTab]
      : contentData?.eng[pageTab]" :key="id">
      <template v-if="data?.type === '01'">
        <ul class="guildList first" :class="{
          whiteBg: data?.bulletBorderType === '1',
          afterSpace: data?.afterSpace,
        }">
          <template v-for="(listData, listId) in data?.formatData
            ? data?.formatData
            : data?.modelBulletContents" :key="listId">
            <li :class="{
              none: data?.bulletType === '',
              check: data?.bulletType === '1',
              dot: data?.bulletType === '2',
              dotOrg: data?.bulletType === '3',
              delta: data?.bulletType === '4',
              deltaOrg: data?.bulletType === '5',
              number: data?.bulletType === '6',
              brackets: data?.bulletType === '7',
              roman: data?.bulletType === '8',
            }">
              <template v-for="(listHalfData, listHalfId) in listData[1]" :key="listHalfId">
                <div class="listContentBox" v-if="listHalfData.modelBulletContentId || listHalfData.sort">
                  <template v-if="listHalfData?.bulletContentType === '01'">
                    <div class="listContent" :class="{ isHint: listHalfData?.contentType === '2' }"
                      v-html="editFormat(listHalfData?.content)"></div>
                  </template>
                  <template v-if="listHalfData?.bulletContentType === '04'">
                    <ul class="dwListFile">
                      <template v-for="(
fileData, fileId
                        ) in listHalfData?.modelBulletFileLists" :key="fileId">
                        <li>
                          <a href="javascript:;" :title="fileData?.fileName" @click="pdfUrlFormat(fileData)"
                            class="fileItem">
                            <p>{{ fileData?.fileReplaceText }}</p>
                          </a>
                        </li>
                      </template>
                    </ul>
                  </template>
                  <template v-if="listHalfData?.bulletContentType === '06'">
                    <div class="imgBox" :class="{
                      tl: listHalfData?.imgAlign === 'left',
                      tr: listHalfData?.imgAlign === 'right',
                      tc: listHalfData?.imgAlign === 'center',
                    }">
                      <img :src="listHalfData?.filePath" :alt="listHalfData?.fileReplaceText"
                        :title="listHalfData?.fileReplaceText" :style="{ width: `${listHalfData?.imgWidth}%` }"
                        v-if="listHalfData?.filePath" />
                    </div>
                  </template>
                  <template v-if="listHalfData?.bulletContentType === '07'">
                    <template v-if="listHalfData?.linkType === '1'">
                      <div class="btnBox column">
                        <a :href="listHalfData?.link" target="_blank" class="linkBtn">{{ listHalfData?.linkName
                        }}<b></b></a>
                      </div>
                    </template>
                    <template v-if="listHalfData?.linkType === '2'">
                      <div class="btnBox row">
                        <a :href="listHalfData?.link" target="_blank" class="btn roundType">{{ listHalfData?.linkName
                        }}<b></b></a>
                      </div>
                    </template>
                    <template v-if="listHalfData?.linkType === '3'">
                      <a class="videoLink" :href="listHalfData?.link" :title="listHalfData?.linkName" target="_blank">
                        <div class="imgBox" v-if="urlTrans(listHalfData?.link)">
                          <img :src="urlTrans(listHalfData?.link)" :alt="listHalfData?.linkName" width="100"
                            height="100" />
                        </div>
                        <p>
                          {{ listHalfData?.linkName }}
                        </p>
                      </a>
                    </template>
                  </template>
                  <template v-if="listHalfData?.bulletContentType === '08'">
                    <template v-if="listHalfData?.tableType === '1'">
                      <figure class="guildTable A">
                        <table>
                          <thead>
                            <tr>
                              <template v-for="(
tableHeadData, tableHeadId
                                ) in listHalfData?.modelBulletTableHeads" :key="tableHeadId">
                                <th class="ak" :class="{
                                  tal: tableHeadData?.align === 'left',
                                  tac: tableHeadData?.align === 'center',
                                  tar: tableHeadData?.align === 'right',
                                  vat: tableHeadData?.verticalAlign === 'top',
                                }" scope="col" :width="windowWidth < 1025
                                  ? listHalfData[
                                    `thWidthMob${tableHeadId + 1}`
                                  ]
                                    ? `${listHalfData[
                                    `thWidthMob${tableHeadId + 1}`
                                    ]
                                    }%`
                                    : null
                                  : tableHeadData?.thWidth
                                    ? `${tableHeadData?.thWidth}%`
                                    : null
                                  " v-html="editFormat(tableHeadData?.thTitle)"></th>
                              </template>
                            </tr>
                          </thead>
                          <tbody>
                            <template v-for="(
tableBodyData, tableBodyId
                              ) in listHalfData?.modelBulletTableTrs" :key="tableBodyId">
                              <tr>
                                <template v-for="(
tdData, tdId
                                  ) in tableBodyData.modelBulletTableTds" :key="tdId">
                                  <td v-html="editFormat(tdData.tdValue)" class="ak" :class="{
                                    tal:
                                      listHalfData?.modelBulletTableHeads[
                                        tdId
                                      ]?.align === 'left',
                                    tac:
                                      listHalfData?.modelBulletTableHeads[
                                        tdId
                                      ]?.align === 'center',
                                    tar:
                                      listHalfData?.modelBulletTableHeads[
                                        tdId
                                      ]?.align === 'right',
                                    vat:
                                      listHalfData?.modelBulletTableHeads[
                                        tdId
                                      ]?.verticalAlign === 'top',
                                  }"></td>
                                </template>
                              </tr>
                            </template>
                          </tbody>
                        </table>
                      </figure>
                    </template>
                    <template v-if="listHalfData?.tableType === '2'">
                      <figure class="guildTable B">
                        <table>
                          <thead>
                            <tr>
                              <template v-for="(
tableHeadData, tableHeadId
                                ) in listHalfData?.modelBulletTableHeads" :key="tableHeadId">
                                <th :class="{
                                  tal: tableHeadData?.align === 'left',
                                  tac: tableHeadData?.align === 'center',
                                  tar: tableHeadData?.align === 'right',
                                  vat: tableHeadData?.verticalAlign === 'top',
                                }" scope="col" :width="tableHeadData?.thWidth
                                  ? `${tableHeadData?.thWidth}%`
                                  : null
                                  " v-html="editFormat(tableHeadData?.thTitle)"></th>
                              </template>
                            </tr>
                          </thead>
                          <tbody>
                            <template v-for="(
tableBodyData, tableBodyId
                              ) in listHalfData?.modelBulletTableTrs" :key="tableBodyId">
                              <tr>
                                <template v-for="(
tdData, tdId
                                  ) in tableBodyData.modelBulletTableTds" :key="tdId">
                                  <td :data-title="listHalfData?.modelBulletTableHeads.find(
                                    (item) => item.thId === tdData.thId
                                  )?.thTitle
                                    " :class="{
                                      tal:
                                        listHalfData?.modelBulletTableHeads[
                                          tdId
                                        ]?.align === 'left',
                                      tac:
                                        listHalfData?.modelBulletTableHeads[
                                          tdId
                                        ]?.align === 'center',
                                      tar:
                                        listHalfData?.modelBulletTableHeads[
                                          tdId
                                        ]?.align === 'right',
                                      vat:
                                        listHalfData?.modelBulletTableHeads[
                                          tdId
                                        ]?.verticalAlign === 'top',
                                      ak: tdId !== 0,
                                      rwdHead: tdId === 0,
                                    }">
                                    <div class="rwdTableContent" :style="{
                                      width:
                                        windowWidth < 1025
                                          ? listHalfData?.thWidthMob1
                                            ? `${listHalfData?.thWidthMob1}%`
                                            : null
                                          : judgeRwdTableWidth(
                                            listHalfData,
                                            tdId,
                                            true
                                          ),
                                    }" v-html="editFormat(
                                      listHalfData?.modelBulletTableHeads.find(
                                        (item) => item.thId === tdData.thId
                                      )?.thTitle
                                    )
                                      "></div>
                                    <div class="tableContent" v-html="editFormat(tdData.tdValue)" :style="{
                                      width:
                                        windowWidth < 1025
                                          ? listHalfData?.thWidthMob2
                                            ? `${listHalfData?.thWidthMob2}%`
                                            : null
                                          : null,
                                    }"></div>
                                  </td>
                                </template>
                              </tr>
                            </template>
                          </tbody>
                        </table>
                      </figure>
                    </template>
                    <template v-if="listHalfData?.tableType === '3'">
                      <figure class="guildTable C">
                        <table>
                          <thead>
                            <tr>
                              <template v-for="(
tableHeadData, tableHeadId
                                ) in listHalfData?.modelBulletTableHeads" :key="tableHeadId">
                                <th scope="col" :width="tableHeadData?.thWidth
                                  ? `${tableHeadData?.thWidth}%`
                                  : null
                                  " v-html="editFormat(tableHeadData?.thTitle)" :class="{
                                    tal: tableHeadData?.align === 'left',
                                    tac: tableHeadData?.align === 'center',
                                    tar: tableHeadData?.align === 'right',
                                    vat: tableHeadData?.verticalAlign === 'top',
                                  }"></th>
                              </template>
                            </tr>
                          </thead>
                          <tbody>
                            <template v-for="(
tableBodyData, tableBodyId
                              ) in listHalfData?.modelBulletTableTrs" :key="tableBodyId">
                              <tr>
                                <template v-for="(
tdData, tdId
                                  ) in tableBodyData.modelBulletTableTds" :key="tdId">
                                  <td :data-title="listHalfData?.modelBulletTableHeads.find(
                                    (item) => item.thId === tdData.thId
                                  )?.thTitle
                                    " :class="{
                                      tal:
                                        listHalfData?.modelBulletTableHeads[
                                          tdId
                                        ]?.align === 'left',
                                      tac:
                                        listHalfData?.modelBulletTableHeads[
                                          tdId
                                        ]?.align === 'center',
                                      tar:
                                        listHalfData?.modelBulletTableHeads[
                                          tdId
                                        ]?.align === 'right',
                                      vat:
                                        listHalfData?.modelBulletTableHeads[
                                          tdId
                                        ]?.verticalAlign === 'top',
                                    }">
                                    <div class="rwdTableContent" v-html="editFormat(
                                      listHalfData?.modelBulletTableHeads.find(
                                        (item) => item.thId === tdData.thId
                                      )?.thTitle
                                    )
                                      "></div>
                                    <div class="tableContent" v-html="editFormat(tdData.tdValue)"></div>
                                  </td>
                                </template>
                              </tr>
                            </template>
                          </tbody>
                        </table>
                      </figure>
                    </template>
                    <template v-if="listHalfData?.tableType === '4'">
                      <figure class="guildTable D">
                        <table>
                          <thead>
                            <tr>
                              <template v-for="(
tableHeadData, tableHeadId
                                ) in listHalfData?.modelBulletTableHeads" :key="tableHeadId">
                                <th :class="{
                                  tal: tableHeadData?.align === 'left',
                                  tac: tableHeadData?.align === 'center',
                                  tar: tableHeadData?.align === 'right',
                                  vat: tableHeadData?.verticalAlign === 'top',
                                }" scope="col" :width="tableHeadData?.thWidth
                                  ? `${tableHeadData?.thWidth}%`
                                  : null
                                  " v-html="editFormat(tableHeadData?.thTitle)"></th>
                              </template>
                            </tr>
                          </thead>
                          <tbody>
                            <template v-for="(
tableBodyData, tableBodyId
                              ) in listHalfData?.modelBulletTableTrs" :key="tableBodyId">
                              <tr>
                                <template v-for="(
tdData, tdId
                                  ) in tableBodyData.modelBulletTableTds" :key="tdId">
                                  <td v-if="tdId !== 0 || tdData.tdValue" :rowspan="tdId === 0
                                    ? tableBodyData.spanIndex
                                    : null
                                    " :data-title="tdId !== 0 && tdId !== 1
                                      ? listHalfData?.modelBulletTableHeads?.find(
                                        (item) => item.thId === tdData.thId
                                      )?.thTitle
                                      : null
                                      " :class="{
                                        tal:
                                          listHalfData?.modelBulletTableHeads[
                                            tdId
                                          ]?.align === 'left',
                                        tac:
                                          listHalfData?.modelBulletTableHeads[
                                            tdId
                                          ]?.align === 'center',
                                        tar:
                                          listHalfData?.modelBulletTableHeads[
                                            tdId
                                          ]?.align === 'right',
                                        vat:
                                          listHalfData?.modelBulletTableHeads[
                                            tdId
                                          ]?.verticalAlign === 'top',
                                      }">
                                    <div class="rwdTableContent" v-html="editFormat(
                                      tdId !== 0 && tdId !== 1
                                        ? listHalfData?.modelBulletTableHeads?.find(
                                          (item) =>
                                            item.thId === tdData.thId
                                        )?.thTitle
                                        : null
                                    )
                                      "></div>
                                    <div class="tableContent" v-html="editFormat(tdData.tdValue)"></div>
                                  </td>
                                </template>
                              </tr>
                            </template>
                          </tbody>
                        </table>
                      </figure>
                    </template>
                    <template v-if="listHalfData?.tableType === '5'">
                      <figure class="guildTable E">
                        <table>
                          <thead>
                            <tr>
                              <template v-for="(
tableHeadData, tableHeadId
                                ) in listHalfData?.modelBulletTableHeads" :key="tableHeadId">
                                <th :class="{
                                  tal: tableHeadData?.align === 'left',
                                  tac: tableHeadData?.align === 'center',
                                  tar: tableHeadData?.align === 'right',
                                  vat: tableHeadData?.verticalAlign === 'top',
                                }" scope="col" :width="tableHeadData?.thWidth
                                  ? `${tableHeadData?.thWidth}%`
                                  : null
                                  " v-html="editFormat(tableHeadData?.thTitle)"></th>
                              </template>
                            </tr>
                          </thead>
                          <tbody>
                            <template v-for="(
tableBodyData, tableBodyId
                              ) in listHalfData?.modelBulletTableTrs" :key="tableBodyId">
                              <tr>
                                <template v-for="(
tdData, tdId
                                  ) in tableBodyData.modelBulletTableTds" :key="tdId">
                                  <td v-if="tdId !== 0 || tdData.tdValue" :rowspan="tdId === 0 
                                    ? tableBodyData.spanIndex
                                    : null
                                    " :data-title="tdId !== 0 && tdId !== 1
                                      ? listHalfData?.modelBulletTableHeads.find(
                                        (item) => item.thId === tdData.thId
                                      )?.thTitle
                                      : null
                                      " :class="{
                                        tal:
                                          listHalfData?.modelBulletTableHeads[
                                            tdId
                                          ]?.align === 'left',
                                        tac:
                                          listHalfData?.modelBulletTableHeads[
                                            tdId
                                          ]?.align === 'center',
                                        tar:
                                          listHalfData?.modelBulletTableHeads[
                                            tdId
                                          ]?.align === 'right',
                                        vat:
                                          listHalfData?.modelBulletTableHeads[
                                            tdId
                                          ]?.verticalAlign === 'top',
                                      }">
                                    <div class="rwdTableContent" v-html="editFormat(
                                      tdId !== 0 && tdId !== 1
                                        ? listHalfData?.modelBulletTableHeads.find(
                                          (item) =>
                                            item.thId === tdData.thId
                                        )?.thTitle
                                        : null
                                    )
                                      "></div>
                                    <div class="tableContent" v-html="editFormat(tdData.tdValue)"></div>
                                  </td>
                                </template>
                              </tr>
                            </template>
                          </tbody>
                        </table>
                      </figure>
                    </template>
                    <template v-if="listHalfData?.tableType === '6'">
                      <div class="editTable" v-html="cleanFormat(listHalfData?.editorContent)"></div>
                    </template>
                  </template>
                  <template v-for="(secListData, secListId) in listHalfData?.formatData" :key="secListId">
                    <template v-for="(secListHalfData, secListHalfId) in secListData" :key="secListHalfId">
                      <ul>
                        <template v-for="(triListData, triListId) in secListHalfData[1]" :key="triListId">
                          <li v-if="triListData?.bulletContentType" :class="{
                            none: triListData?.bulletType === '',
                            check:
                              triListData?.bulletType === '1' ,
                            dot:
                              triListData?.bulletType === '2' ,
                            dotOrg:
                              triListData?.bulletType === '3' ,
                            delta:
                              triListData?.bulletType === '4' ,
                            deltaOrg:
                              triListData?.bulletType === '5' ,
                            number:
                              triListData?.bulletType === '6' ,
                            brackets:
                              triListData?.bulletType === '7' ,
                            roman:
                              triListData?.bulletType === '8' ,
                          }">
                            <template v-if="triListData.bulletContentType === '01'">
                              <div class="listContent" :class="{
                                isHint: triListData?.contentType === '2',
                              }" v-html="editFormat(triListData?.content)"></div>
                            </template>
                            <template v-if="triListData.bulletContentType === '04'">
                              <ul class="dwListFile">
                                <template v-for="(
fileData, fileId
                                  ) in triListData?.modelBulletFileLists" :key="fileId">
                                  <li>
                                    <a href="javascript:;" :title="fileData?.fileName" @click="pdfUrlFormat(fileData)"
                                      class="fileItem">
                                      <p>{{ fileData?.fileReplaceText }}</p>
                                    </a>
                                  </li>
                                </template>
                              </ul>
                            </template>
                            <template v-if="triListData.bulletContentType === '06'">
                              <div class="imgBox" :class="{
                                tl: triListData?.imgAlign === 'left',
                                tr: triListData?.imgAlign === 'right',
                                tc: triListData?.imgAlign === 'center',
                              }">
                                <img :src="triListData?.filePath" :alt="triListData?.fileReplaceText"
                                  :title="triListData?.fileReplaceText" :style="{
                                    width: `${triListData?.imgWidth}%`,
                                  }" v-if="triListData?.filePath" />
                              </div>
                            </template>
                            <template v-if="triListData.bulletContentType === '07'">
                              <template v-if="triListData?.linkType === '1'">
                                <div class="btnBox column">
                                  <a :href="triListData?.link" target="_blank" class="linkBtn">{{ triListData?.linkName
                                  }}<b></b></a>
                                </div>
                              </template>
                              <template v-if="triListData?.linkType === '2'">
                                <div class="btnBox row">
                                  <a :href="triListData?.link" target="_blank" class="btn roundType">{{
                                    triListData?.linkName }}<b></b></a>
                                </div>
                              </template>
                              <template v-if="triListData?.linkType === '3'">
                                <a class="videoLink" :href="triListData?.link" :title="triListData?.linkName"
                                  target="_blank">
                                  <div class="imgBox" v-if="urlTrans(triListData?.link)">
                                    <img :src="urlTrans(triListData?.link)" :alt="triListData?.linkName" width="100"
                                      height="100" />
                                  </div>
                                  <p>
                                    {{ triListData?.linkName }}
                                  </p>
                                </a>
                              </template>
                            </template>
                            <template v-if="triListData.bulletContentType === '08'">
                              <template v-if="triListData?.tableType === '1'">
                                <figure class="guildTable A">
                                  <table>
                                    <thead>
                                      <tr>
                                        <template v-for="(
tableHeadData, tableHeadId
                                          ) in triListData?.modelBulletTableHeads" :key="tableHeadId">
                                          <th class="ak" :class="{
                                            tal:
                                              tableHeadData?.align === 'left',
                                            tac:
                                              tableHeadData?.align ===
                                              'center',
                                            tar:
                                              tableHeadData?.align ===
                                              'right',
                                            vat:
                                              tableHeadData?.verticalAlign ===
                                              'top',
                                          }" scope="col" :width="windowWidth < 1025
                                            ? triListData[
                                              `thWidthMob${tableHeadId + 1
                                              }`
                                            ]
                                              ? `${triListData[
                                              `thWidthMob${tableHeadId + 1
                                              }`
                                              ]
                                              }%`
                                              : null
                                            : tableHeadData?.thWidth
                                              ? `${tableHeadData?.thWidth}%`
                                              : null
                                            " v-html="editFormat(tableHeadData?.thTitle)
                                              "></th>
                                        </template>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      <template v-for="(
tableBodyData, tableBodyId
                                        ) in triListData?.modelBulletTableTrs" :key="tableBodyId">
                                        <tr>
                                          <template v-for="(
tdData, tdId
                                            ) in tableBodyData.modelBulletTableTds" :key="tdId">
                                            <td v-html="editFormat(tdData.tdValue)
                                              " class="ak" :class="{
                                                tal:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.align === 'left',
                                                tac:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.align === 'center',
                                                tar:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.align === 'right',
                                                vat:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.verticalAlign === 'top',
                                              }"></td>
                                          </template>
                                        </tr>
                                      </template>
                                    </tbody>
                                  </table>
                                </figure>
                              </template>
                              <template v-if="triListData?.tableType === '2'">
                                <figure class="guildTable B">
                                  <table>
                                    <thead>
                                      <tr>
                                        <template v-for="(
tableHeadData, tableHeadId
                                          ) in triListData?.modelBulletTableHeads" :key="tableHeadId">
                                          <th :class="{
                                            tal:
                                              tableHeadData?.align === 'left',
                                            tac:
                                              tableHeadData?.align ===
                                              'center',
                                            tar:
                                              tableHeadData?.align ===
                                              'right',
                                            vat:
                                              tableHeadData?.verticalAlign ===
                                              'top',
                                          }" scope="col" :width="tableHeadData?.thWidth
                                            ? `${tableHeadData?.thWidth}%`
                                            : null
                                            " v-html="editFormat(tableHeadData?.thTitle)
                                              "></th>
                                        </template>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      <template v-for="(
tableBodyData, tableBodyId
                                        ) in triListData?.modelBulletTableTrs" :key="tableBodyId">
                                        <tr>
                                          <template v-for="(
tdData, tdId
                                            ) in tableBodyData.modelBulletTableTds" :key="tdId">
                                            <td :data-title="triListData?.modelBulletTableHeads.find(
                                              (item) =>
                                                item.thId === tdData.thId
                                            )?.thTitle
                                              " :class="{
                                                tal:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.align === 'left',
                                                tac:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.align === 'center',
                                                tar:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.align === 'right',
                                                vat:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.verticalAlign === 'top',
                                                ak: tdId !== 0,
                                                rwdHead: tdId === 0,
                                              }">
                                              <div class="rwdTableContent" :style="{
                                                width:
                                                  windowWidth < 1025
                                                    ? triListData?.thWidthMob1
                                                      ? `${triListData?.thWidthMob1}%`
                                                      : null
                                                    : judgeRwdTableWidth(
                                                      triListData,
                                                      tdId,
                                                      true
                                                    ),
                                              }" v-html="editFormat(
                                                triListData?.modelBulletTableHeads.find(
                                                  (item) =>
                                                    item.thId ===
                                                    tdData.thId
                                                )?.thTitle
                                              )
                                                "></div>
                                              <div class="tableContent" v-html="editFormat(tdData.tdValue)
                                                " :style="{
                                                  width:
                                                    windowWidth < 1025
                                                      ? triListData?.thWidthMob2
                                                        ? `${triListData?.thWidthMob2}%`
                                                        : null
                                                      : null,
                                                }"></div>
                                            </td>
                                          </template>
                                        </tr>
                                      </template>
                                    </tbody>
                                  </table>
                                </figure>
                              </template>
                              <template v-if="triListData?.tableType === '3'">
                                <figure class="guildTable C">
                                  <table>
                                    <thead>
                                      <tr>
                                        <template v-for="(
tableHeadData, tableHeadId
                                          ) in triListData?.modelBulletTableHeads" :key="tableHeadId">
                                          <th :class="{
                                            tal:
                                              tableHeadData?.align === 'left',
                                            tac:
                                              tableHeadData?.align ===
                                              'center',
                                            tar:
                                              tableHeadData?.align ===
                                              'right',
                                            vat:
                                              tableHeadData?.verticalAlign ===
                                              'top',
                                          }" scope="col" :width="tableHeadData?.thWidth
                                            ? `${tableHeadData?.thWidth}%`
                                            : null
                                            " v-html="editFormat(tableHeadData?.thTitle)
                                              "></th>
                                        </template>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      <template v-for="(
tableBodyData, tableBodyId
                                        ) in triListData?.modelBulletTableTrs" :key="tableBodyId">
                                        <tr>
                                          <template v-for="(
tdData, tdId
                                            ) in tableBodyData.modelBulletTableTds" :key="tdId">
                                            <td :data-title="triListData?.modelBulletTableHeads.find(
                                              (item) =>
                                                item.thId === tdData.thId
                                            )?.thTitle
                                              " :class="{
                                                tal:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.align === 'left',
                                                tac:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.align === 'center',
                                                tar:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.align === 'right',
                                                vat:
                                                  triListData
                                                    ?.modelBulletTableHeads[
                                                    tdId
                                                  ]?.verticalAlign === 'top',
                                              }">
                                              <div class="rwdTableContent" v-html="editFormat(
                                                triListData?.modelBulletTableHeads.find(
                                                  (item) =>
                                                    item.thId ===
                                                    tdData.thId
                                                )?.thTitle
                                              )
                                                "></div>
                                              <div class="tableContent" v-html="editFormat(tdData.tdValue)
                                                "></div>
                                            </td>
                                          </template>
                                        </tr>
                                      </template>
                                    </tbody>
                                  </table>
                                </figure>
                              </template>
                              <template v-if="triListData?.tableType === '4'">
                                <figure class="guildTable D">
                                  <table>
                                    <thead>
                                      <tr>
                                        <template v-for="(
tableHeadData, tableHeadId
                                          ) in triListData?.modelBulletTableHeads" :key="tableHeadId">
                                          <th :class="{
                                            tal:
                                              tableHeadData?.align === 'left',
                                            tac:
                                              tableHeadData?.align ===
                                              'center',
                                            tar:
                                              tableHeadData?.align ===
                                              'right',
                                            vat:
                                              tableHeadData?.verticalAlign ===
                                              'top',
                                          }" scope="col" :width="tableHeadData?.thWidth
                                            ? `${tableHeadData?.thWidth}%`
                                            : null
                                            " v-html="editFormat(tableHeadData?.thTitle)
                                              "></th>
                                        </template>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      <template v-for="(
tableBodyData, tableBodyId
                                        ) in triListData?.modelBulletTableTrs" :key="tableBodyId">
                                        <tr>
                                          <template v-for="(
tdData, tdId
                                            ) in tableBodyData.modelBulletTableTds" :key="tdId">
                                            <td v-if="
                                              tdId !== 0 || tdData.tdValue
                                            " :rowspan="tdId === 0
                                              ? tableBodyData.spanIndex
                                              : null
                                              " :data-title="tdId !== 0 && tdId !== 1
                                                ? triListData?.modelBulletTableHeads?.find(
                                                  (item) =>
                                                    item.thId ===
                                                    tdData.thId
                                                )?.thTitle
                                                : null
                                                " :class="{
                                                  tal:
                                                    triListData
                                                      ?.modelBulletTableHeads[
                                                      tdId
                                                    ]?.align === 'left',
                                                  tac:
                                                    triListData
                                                      ?.modelBulletTableHeads[
                                                      tdId
                                                    ]?.align === 'center',
                                                  tar:
                                                    triListData
                                                      ?.modelBulletTableHeads[
                                                      tdId
                                                    ]?.align === 'right',
                                                  vat:
                                                    triListData
                                                      ?.modelBulletTableHeads[
                                                      tdId
                                                    ]?.verticalAlign === 'top',
                                                }">
                                              <div class="rwdTableContent" v-html="editFormat(
                                                tdId !== 0 && tdId !== 1
                                                  ? triListData?.modelBulletTableHeads?.find(
                                                    (item) =>
                                                      item.thId ===
                                                      tdData.thId
                                                  )?.thTitle
                                                  : null
                                              )
                                                "></div>
                                              <div class="tableContent" v-html="editFormat(tdData.tdValue)
                                                "></div>
                                            </td>
                                          </template>
                                        </tr>
                                      </template>
                                    </tbody>
                                  </table>
                                </figure>
                              </template>
                              <template v-if="triListData?.tableType === '5'">
                                <figure class="guildTable E">
                                  <table>
                                    <thead>
                                      <tr>
                                        <template v-for="(
tableHeadData, tableHeadId
                                          ) in triListData?.modelBulletTableHeads" :key="tableHeadId">
                                          <th :class="{
                                            tal:
                                              tableHeadData?.align === 'left',
                                            tac:
                                              tableHeadData?.align ===
                                              'center',
                                            tar:
                                              tableHeadData?.align ===
                                              'right',
                                            vat:
                                              tableHeadData?.verticalAlign ===
                                              'top',
                                          }" scope="col" :width="tableHeadData?.thWidth
                                            ? `${tableHeadData?.thWidth}%`
                                            : null
                                            " v-html="editFormat(tableHeadData?.thTitle)
                                              "></th>
                                        </template>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      <template v-for="(
tableBodyData, tableBodyId
                                        ) in triListData?.modelBulletTableTrs" :key="tableBodyId">
                                        <tr>
                                          <template v-for="(
tdData, tdId
                                            ) in tableBodyData.modelBulletTableTds" :key="tdId">
                                            <td v-if="
                                              tdId !== 0 || tdData.tdValue
                                            " :rowspan="tdId === 0
                                              ? tableBodyData.spanIndex
                                              : null
                                              " :data-title="tdId !== 0 && tdId !== 1
                                                ? triListData?.modelBulletTableHeads.find(
                                                  (item) =>
                                                    item.thId ===
                                                    tdData.thId
                                                )?.thTitle
                                                : null
                                                " :class="{
                                                  tal:
                                                    triListData
                                                      ?.modelBulletTableHeads[
                                                      tdId
                                                    ]?.align === 'left',
                                                  tac:
                                                    triListData
                                                      ?.modelBulletTableHeads[
                                                      tdId
                                                    ]?.align === 'center',
                                                  tar:
                                                    triListData
                                                      ?.modelBulletTableHeads[
                                                      tdId
                                                    ]?.align === 'right',
                                                  vat:
                                                    triListData
                                                      ?.modelBulletTableHeads[
                                                      tdId
                                                    ]?.verticalAlign === 'top',
                                                }">
                                              <div class="rwdTableContent" v-html="editFormat(
                                                tdId !== 0 && tdId !== 1
                                                  ? triListData?.modelBulletTableHeads.find(
                                                    (item) =>
                                                      item.thId ===
                                                      tdData.thId
                                                  )?.thTitle
                                                  : null
                                              )
                                                "></div>
                                              <div class="tableContent" v-html="editFormat(tdData.tdValue)
                                                "></div>
                                            </td>
                                          </template>
                                        </tr>
                                      </template>
                                    </tbody>
                                  </table>
                                </figure>
                              </template>
                              <template v-if="triListData?.tableType === '6'">
                                <div class="editTable" v-html="cleanFormat(triListData?.editorContent)"></div>
                              </template>
                            </template>

                            <template v-for="(
triListQuarterData, triListQuarterId
                              ) in triListData.formatData" :key="triListQuarterId">
                              <template v-for="(
triListHalfData, triListHalfId
                                ) in triListQuarterData" :key="triListHalfId">
                                <ul>
                                  <template v-for="(
forListData, forListId
                                    ) in triListHalfData[1]" :key="forListId">
                                    <li :class="{
                                      none: forListData?.bulletType === '',
                                      check: forListData?.bulletType === '1',
                                      dot: forListData?.bulletType === '2',
                                      dotOrg: forListData?.bulletType === '3',
                                      delta: forListData?.bulletType === '4',
                                      deltaOrg:
                                        forListData?.bulletType === '5',
                                      number: forListData?.bulletType === '6',
                                      brackets:
                                        forListData?.bulletType === '7',
                                      roman: forListData?.bulletType === '8',
                                    }">
                                      <div class="listContent" v-html="cleanFormat(forListData.editorContent)"></div>
                                    </li>
                                  </template>
                                </ul>
                              </template>
                            </template>
                          </li>
                        </template>
                      </ul>
                    </template>
                  </template>
                </div>
              </template>
            </li>
          </template>
        </ul>
      </template>

      <template v-if="data?.type === '02'">
        <div class="characterCardOut" :class="{ afterSpace: data?.afterSpace }">
          <template v-for="(characterRwdData, characterRwdId) in data?.rwdData.four" :key="characterRwdId">
            <div class="characterCardArea four" :class="{
              mb0:
                characterRwdId + 1 === data?.rwdData.four.length &&
                id + 1 ===
                (language === 0
                  ? contentData?.cn.length
                  : contentData?.eng.length),
            }">
              <ul class="charterList">
                <template v-for="(characterData, characterId) in characterRwdData" :key="characterId">
                  <li :class="{
                    focus:
                      characterSwitch[data.modelCollapseId] ===
                      characterData.modelCollapseSectionId,
                  }" :id="`character${characterData.modelCollapseSectionId}`" @click="
                    charterSwitchEvent(
                      data.modelCollapseId,
                      characterData.modelCollapseSectionId
                    )
                    ">
                    <a href="javascript:;" :title="characterData.subtitle">
                      <div class="charterListInfo">
                        <p class="job" v-if="characterData.title">
                          {{ characterData.title }}
                        </p>
                        <p class="name" v-if="characterData.subtitle">
                          {{ characterData.subtitle }}
                        </p>
                        <p class="title" v-if="characterData.remark">
                          {{ characterData.remark }}
                        </p>
                      </div>
                    </a>
                  </li>
                </template>
              </ul>
              <template v-for="(characterData, characterId) in characterRwdData" :key="characterId">
                <div class="charterGridBox" :class="{
                  focus:
                    characterSwitch[data.modelCollapseId] ===
                    characterData.modelCollapseSectionId,
                }">
                  <div class="charterContentArea">
                    <div class="imgBox" v-if="characterData?.filePath">
                      <img :src="characterData?.filePath" :alt="characterData?.fileReplaceText"
                        :title="characterData?.fileReplaceText" />
                    </div>

                    <div class="box">
                      <template v-for="(
contentOutData, contentOutId
                        ) in characterData.formatModelCollapseSubContents" :key="contentOutId">
                        <div class="charterContentBox">
                          <template v-for="(contentData, contentId) in contentOutData" :key="contentId">
                            <p class="charterContentTitle" v-if="
                              characterData.remark &&
                              contentId === 0 &&
                              contentOutId === 0
                            ">
                              {{ characterData.remark }}
                            </p>
                            <p class="charterContentTitle" v-if="
                              contentOutId === 0 &&
                              contentId === 0 &&
                              characterData.contentTitle
                            ">
                              {{ characterData.contentTitle }}
                            </p>
                            <div class="charterContent">
                              <p class="charterContentTitle">
                                {{ contentData.subTitle }}
                              </p>
                              <div class="scroll">
                                <div class="charterContentBar" v-html="editFormat(contentData.content)"></div>
                              </div>
                            </div>
                          </template>
                        </div>
                      </template>
                    </div>
                  </div>
                </div>
              </template>
            </div>
          </template>
          <template v-for="(characterRwdData, characterRwdId) in data?.rwdData.three" :key="characterRwdId">
            <div class="characterCardArea three" :class="{
              mb0:
                characterRwdId + 1 === data?.rwdData.three.length &&
                id + 1 ===
                (language === 0 &&
                  characterRwdId + 1 !== data?.rwdData.three.length
                  ? contentData?.cn.length
                  : contentData?.eng.length),
            }">
              <ul class="charterList">
                <template v-for="(characterData, characterId) in characterRwdData" :key="characterId">
                  <li :class="{
                    focus:
                      characterSwitch[data.modelCollapseId] ===
                      characterData.modelCollapseSectionId,
                  }" :id="`character${characterData.modelCollapseSectionId}`" @click="
                    charterSwitchEvent(
                      data.modelCollapseId,
                      characterData.modelCollapseSectionId
                    )
                    ">
                    <a href="javascript:;" :title="characterData.subtitle">
                      <div class="charterListInfo">
                        <p class="job" v-if="characterData.title">
                          {{ characterData.title }}
                        </p>
                        <p class="name" v-if="characterData.subtitle">
                          {{ characterData.subtitle }}
                        </p>
                        <p class="title" v-if="characterData.remark">
                          {{ characterData.remark }}
                        </p>
                      </div>
                    </a>
                  </li>
                </template>
              </ul>
              <template v-for="(characterData, characterId) in characterRwdData" :key="characterId">
                <div class="charterGridBox" :class="{
                  focus:
                    characterSwitch[data.modelCollapseId] ===
                    characterData.modelCollapseSectionId,
                }">
                  <div class="charterContentArea">
                    <div class="imgBox" v-if="characterData?.filePath">
                      <img :src="characterData?.filePath" :alt="characterData?.fileReplaceText"
                        :title="characterData?.fileReplaceText" />
                    </div>

                    <div class="box">
                      <template v-for="(
contentOutData, contentOutId
                        ) in characterData.formatModelCollapseSubContents" :key="contentOutId">
                        <div class="charterContentBox">
                          <template v-for="(contentData, contentId) in contentOutData" :key="contentId">
                            <p class="charterContentTitle" v-if="
                              characterData.remark &&
                              contentId === 0 &&
                              contentOutId === 0
                            ">
                              {{ characterData.remark }}
                            </p>
                            <p class="charterContentTitle" v-if="
                              contentOutId === 0 &&
                              contentId === 0 &&
                              characterData.contentTitle
                            ">
                              {{ characterData.contentTitle }}
                            </p>
                            <div class="charterContent">
                              <p class="charterContentTitle">
                                {{ contentData.subTitle }}
                              </p>
                              <div class="scroll">
                                <div class="charterContentBar" v-html="editFormat(contentData.content)"></div>
                              </div>
                            </div>
                          </template>
                        </div>
                      </template>
                    </div>
                  </div>
                </div>
              </template>
            </div>
          </template>
          <template v-for="(characterRwdData, characterRwdId) in data?.rwdData.two" :key="characterRwdId">
            <div class="characterCardArea two" :class="{
              mb0:
                characterRwdId + 1 === data?.rwdData.two.length &&
                id + 1 ===
                (language === 0
                  ? contentData?.cn.length
                  : contentData?.eng.length),
            }">
              <ul class="charterList">
                <template v-for="(characterData, characterId) in characterRwdData" :key="characterId">
                  <li :class="{
                    focus:
                      characterSwitch[data.modelCollapseId] ===
                      characterData.modelCollapseSectionId,
                  }" :id="`character${characterData.modelCollapseSectionId}`" @click="
                    charterSwitchEvent(
                      data.modelCollapseId,
                      characterData.modelCollapseSectionId
                    )
                    ">
                    <a href="javascript:;" :title="characterData.subtitle">
                      <div class="charterListInfo">
                        <p class="job" v-if="characterData.title">
                          {{ characterData.title }}
                        </p>
                        <p class="name" v-if="characterData.subtitle">
                          {{ characterData.subtitle }}
                        </p>
                        <p class="title" v-if="characterData.remark">
                          {{ characterData.remark }}
                        </p>
                      </div>
                    </a>
                  </li>
                </template>
              </ul>
              <template v-for="(characterData, characterId) in characterRwdData" :key="characterId">
                <div class="charterGridBox" :class="{
                  focus:
                    characterSwitch[data.modelCollapseId] ===
                    characterData.modelCollapseSectionId,
                }">
                  <div class="charterContentArea">
                    <div class="imgBox" v-if="characterData?.filePath">
                      <img :src="characterData?.filePath" :alt="characterData?.fileReplaceText"
                        :title="characterData?.fileReplaceText" />
                    </div>

                    <div class="box">
                      <template v-for="(
contentOutData, contentOutId
                        ) in characterData.formatModelCollapseSubContents" :key="contentOutId">
                        <div class="charterContentBox">
                          <template v-for="(contentData, contentId) in contentOutData" :key="contentId">
                            <p class="charterContentTitle" v-if="
                              characterData.remark &&
                              contentId === 0 &&
                              contentOutId === 0
                            ">
                              {{ characterData.remark }}
                            </p>
                            <p class="charterContentTitle" v-if="
                              contentOutId === 0 &&
                              contentId === 0 &&
                              characterData.contentTitle
                            ">
                              {{ characterData.contentTitle }}
                            </p>
                            <div class="charterContent">
                              <p class="charterContentTitle">
                                {{ contentData.subTitle }}
                              </p>
                              <div class="scroll">
                                <div class="charterContentBar" v-html="editFormat(contentData.content)"></div>
                              </div>
                            </div>
                          </template>
                        </div>
                      </template>
                    </div>
                  </div>
                </div>
              </template>
            </div>
          </template>
          <template v-for="(characterRwdData, characterRwdId) in data?.rwdData.one" :key="characterRwdId">
            <div class="characterCardArea one" :class="{
              mb0:
                characterRwdId + 1 === data?.rwdData.one.length &&
                id + 1 ===
                (language === 0
                  ? contentData?.cn.length
                  : contentData?.eng.length),
            }">
              <ul class="charterList">
                <template v-for="(characterData, characterId) in characterRwdData" :key="characterId">
                  <li :class="{
                    focus:
                      characterSwitch[data.modelCollapseId] ===
                      characterData.modelCollapseSectionId,
                  }" :id="`character${characterData.modelCollapseSectionId}`" @click="
                    charterSwitchEvent(
                      data.modelCollapseId,
                      characterData.modelCollapseSectionId
                    )
                    ">
                    <a href="javascript:;" :title="characterData.subtitle">
                      <div class="charterListInfo">
                        <p class="job" v-if="characterData.title">
                          {{ characterData.title }}
                        </p>
                        <p class="name" v-if="characterData.subtitle">
                          {{ characterData.subtitle }}
                        </p>
                        <p class="title" v-if="characterData.remark">
                          {{ characterData.remark }}
                        </p>
                      </div>
                    </a>
                  </li>
                </template>
              </ul>
              <template v-for="(characterData, characterId) in characterRwdData" :key="characterId">
                <div class="charterGridBox" :class="{
                  focus:
                    characterSwitch[data.modelCollapseId] ===
                    characterData.modelCollapseSectionId,
                }">
                  <div class="charterContentArea">
                    <div class="imgBox" v-if="characterData?.filePath">
                      <img :src="characterData?.filePath" :alt="characterData?.fileReplaceText"
                        :title="characterData?.fileReplaceText" />
                    </div>

                    <div class="box">
                      <template v-for="(
contentOutData, contentOutId
                        ) in characterData.formatModelCollapseSubContents" :key="contentOutId">
                        <div class="charterContentBox">
                          <template v-for="(contentData, contentId) in contentOutData" :key="contentId">
                            <p class="charterContentTitle" v-if="
                              characterData.remark &&
                              contentId === 0 &&
                              contentOutId === 0
                            ">
                              {{ characterData.remark }}
                            </p>
                            <p class="charterContentTitle" v-if="
                              contentOutId === 0 &&
                              contentId === 0 &&
                              characterData.contentTitle
                            ">
                              {{ characterData.contentTitle }}
                            </p>

                            <div class="charterContent">
                              <p class="charterContentTitle">
                                {{ contentData.subTitle }}
                              </p>
                              <div class="scroll">
                                <div class="charterContentBar" v-html="editFormat(contentData.content)"></div>
                              </div>
                            </div>
                          </template>
                        </div>
                      </template>
                    </div>
                  </div>
                </div>
              </template>
            </div>
          </template>
        </div>
      </template>

      <template v-if="data?.type === '03'">
        <div v-html="editFormat(data?.content)" :class="{
          afterSpace: data?.afterSpace,
          isHint: data?.contentType === '2',
        }" class="guildContent"></div>
      </template>

      <template v-if="data?.type === '04'">
        <ul class="dwListFile" :class="{ afterSpace: data?.afterSpace }">
          <template v-for="(fileData, fileId) in data?.modelFileLists" :key="fileId">
            <li>
              <a href="javascript:;" :title="fileData?.fileName" @click="pdfUrlFormat(fileData)">
                <p>{{ fileData?.fileReplaceText }}</p>
              </a>
            </li>
          </template>
        </ul>
      </template>

      <template v-if="data?.type === '05'">
        <div class="imgF w3" :class="{
          FLeft: data?.imgAlignLeft,
          FRight: !data?.imgAlignLeft,
          afterSpace: data?.afterSpace
        }">
          <p class="imgP" :style="{ width: data?.imgWidth ? `${data?.imgWidth}%` : null }">
            <img v-if="data?.filePath" :src="data?.filePath" :alt="data?.fileReplaceText"
              :title="data?.fileReplaceText" />
          </p>
          <template v-if="data?.title">
            <p class="guildTitle A" v-if="data?.titleType === '1'">
              {{ data?.title }}
            </p>
            <p class="guildTitle B" v-if="data?.titleType === '2'">
              {{ data?.title }}
            </p>
            <p class="guildTitle C" v-if="data?.titleType === '3'">
              {{ data?.title }}
            </p>
            <p class="guildTitle D" v-if="data?.titleType === '4'">
              {{ data?.title }}
            </p>
            <p class="guildTitle E" v-if="data?.titleType === '5'">
              {{ data?.title }}
            </p>
          </template>
          <div v-if="data?.content" v-html="editFormat(data?.content)" :class="{ afterSpace: data?.afterSpace }"></div>
        </div>
      </template>

      <template v-if="data?.type === '06'">
        <div class="imgBox" :class="{
          afterSpace: data?.afterSpace,
          tl: data?.imgAlign === 'left',
          tr: data?.imgAlign === 'right',
          tc: data?.imgAlign === 'center',
        }">
          <img :src="data?.filePath" :alt="data?.fileReplaceText" :title="data?.fileReplaceText"
            :style="{ width: `${data?.imgWidth}%` }" v-if="data?.filePath" />
        </div>
      </template>

      <template v-if="data?.type === '07'">
        <template v-if="data?.linkType === '1'">
          <div class="btnBox column" :class="{ afterSpace: data?.afterSpace }">
            <a :href="data?.link" target="_blank" class="linkBtn">{{ data?.linkName }}<b></b></a>
          </div>
        </template>
        <template v-if="data?.linkType === '2'">
          <div class="btnBox row" :class="{ afterSpace: data?.afterSpace }">
            <a :href="data?.link" target="_blank" class="btn roundType">{{ data?.linkName }}<b></b></a>
          </div>
        </template>
        <template v-if="data?.linkType === '3'">
          <a class="videoLink" :href="data?.link" :title="data?.linkName" target="_blank"
            :class="{ afterSpace: data?.afterSpace }">
            <div class="imgBox" v-if="urlTrans(data?.link)">
              <img :src="urlTrans(data?.link)" :alt="data?.linkName" width="300" height="300" />
            </div>

            <p>
              {{ data?.linkName }}
            </p>
          </a>
        </template>
      </template>

      <template v-if="data?.type === '08'">
        <template v-if="data?.tableType === '1'">
          <figure class="guildTable A" :class="{ afterSpace: data?.afterSpace }">
            <table>
              <thead>
                <tr>
                  <template v-for="(
tableHeadData, tableHeadId
                    ) in data?.modelTableHeads" :key="tableHeadId">
                    <th class="ak" :class="{
                      tal: tableHeadData?.align === 'left',
                      tac: tableHeadData?.align === 'center',
                      tar: tableHeadData?.align === 'right',
                      vat: tableHeadData?.verticalAlign === 'top',
                    }" scope="col" :width="windowWidth < 1025
                      ? data[`thWidthMob${tableHeadId + 1}`]
                        ? `${data[`thWidthMob${tableHeadId + 1}`]}%`
                        : null
                      : tableHeadData?.thWidth
                        ? `${tableHeadData?.thWidth}%`
                        : null
                      " v-html="editFormat(tableHeadData?.thTitle)"></th>
                  </template>
                </tr>
              </thead>
              <tbody>
                <template v-for="(tableBodyData, tableBodyId) in data?.modelTableTrs" :key="tableBodyId">
                  <tr>
                    <template v-for="(tdData, tdId) in tableBodyData.modelTableTds" :key="tdId">
                      <td v-html="editFormat(tdData.tdValue)" class="ak" :class="{
                        tal: data?.modelTableHeads[tdId]?.align === 'left',
                        tac: data?.modelTableHeads[tdId]?.align === 'center',
                        tar: data?.modelTableHeads[tdId]?.align === 'right',
                        vat:
                          data?.modelTableHeads[tdId]?.verticalAlign ===
                          'top',
                      }"></td>
                    </template>
                  </tr>
                </template>
              </tbody>
            </table>
          </figure>
        </template>
        <template v-if="data?.tableType === '2'">
          <figure class="guildTable B" :class="{ afterSpace: data?.afterSpace }">
            <table>
              <thead>
                <tr>
                  <template v-for="(
tableHeadData, tableHeadId
                    ) in data?.modelTableHeads" :key="tableHeadId">
                    <th :class="{
                      tal: tableHeadData?.align === 'left',
                      tac: tableHeadData?.align === 'center',
                      tar: tableHeadData?.align === 'right',
                      vat: tableHeadData?.verticalAlign === 'top',
                    }" scope="col" :width="tableHeadData?.thWidth
                      ? `${tableHeadData?.thWidth}%`
                      : null
                      " v-html="editFormat(tableHeadData?.thTitle)"></th>
                  </template>
                </tr>
              </thead>
              <tbody>
                <template v-for="(tableBodyData, tableBodyId) in data?.modelTableTrs" :key="tableBodyId">
                  <tr>
                    <template v-for="(tdData, tdId) in tableBodyData.modelTableTds" :key="tdId">
                      <td :data-title="data?.modelTableHeads?.find(
                        (item) => item.thId === tdData.thId
                      )?.thTitle
                        " :class="{
                          tal: data?.modelTableHeads[tdId]?.align === 'left',
                          tac: data?.modelTableHeads[tdId]?.align === 'center',
                          tar: data?.modelTableHeads[tdId]?.align === 'right',
                          vat:
                            data?.modelTableHeads[tdId]?.verticalAlign ===
                            'top',
                          ak: tdId !== 0,
                          rwdHead: tdId === 0,
                        }">
                        <div class="rwdTableContent" :style="{
                          width:
                            windowWidth < 1025
                              ? data?.thWidthMob1
                                ? `${data?.thWidthMob1}%`
                                : null
                              : judgeRwdTableWidth(data, tdId),
                        }" v-html="editFormat(
                          data?.modelTableHeads?.find(
                            (item) => item.thId === tdData.thId
                          )?.thTitle
                        )
                          "></div>
                        <div class="tableContent" v-html="editFormat(tdData.tdValue)" :style="{
                          width:
                            windowWidth < 1025
                              ? data?.thWidthMob2
                                ? `${data?.thWidthMob2}%`
                                : null
                              : null,
                        }"></div>
                      </td>
                    </template>
                  </tr>
                </template>
              </tbody>
            </table>
          </figure>
        </template>
        <template v-if="data?.tableType === '3'">
          <figure class="guildTable C" :class="{ afterSpace: data?.afterSpace }">
            <table>
              <thead>
                <tr>
                  <template v-for="(
tableHeadData, tableHeadId
                    ) in data?.modelTableHeads" :key="tableHeadId">
                    <th scope="col" :width="tableHeadData?.thWidth
                      ? `${tableHeadData?.thWidth}%`
                      : null
                      " v-html="editFormat(tableHeadData?.thTitle)" :class="{
                        tal: tableHeadData?.align === 'left',
                        tac: tableHeadData?.align === 'center',
                        tar: tableHeadData?.align === 'right',
                        vat: tableHeadData?.verticalAlign === 'top',
                      }"></th>
                  </template>
                </tr>
              </thead>
              <tbody>
                <template v-for="(tableBodyData, tableBodyId) in data?.modelTableTrs" :key="tableBodyId">
                  <tr>
                    <template v-for="(tdData, tdId) in tableBodyData.modelTableTds" :key="tdId">
                      <td :data-title="data?.modelTableHeads?.find(
                        (item) => item.thId === tdData.thId
                      )?.thTitle
                        " :class="{
                          tal: data?.modelTableHeads[tdId]?.align === 'left',
                          tac: data?.modelTableHeads[tdId]?.align === 'center',
                          tar: data?.modelTableHeads[tdId]?.align === 'right',
                          vat:
                            data?.modelTableHeads[tdId]?.verticalAlign ===
                            'top',
                        }">
                        <div class="rwdTableContent" v-html="editFormat(
                          data?.modelTableHeads?.find(
                            (item) => item.thId === tdData.thId
                          )?.thTitle
                        )
                          "></div>
                        <div class="tableContent" v-html="editFormat(tdData.tdValue)"></div>
                      </td>
                    </template>
                  </tr>
                </template>
              </tbody>
            </table>
          </figure>
        </template>
        <template v-if="data?.tableType === '4'">
          <figure class="guildTable D" :class="{ afterSpace: data?.afterSpace }">
            <table>
              <thead>
                <tr>
                  <template v-for="(
tableHeadData, tableHeadId
                    ) in data?.modelTableHeads" :key="tableHeadId">
                    <th scope="col" :width="tableHeadData?.thWidth
                      ? `${tableHeadData?.thWidth}%`
                      : null
                      " v-html="editFormat(tableHeadData?.thTitle)" :class="{
                        tal: tableHeadData?.align === 'left',
                        tac: tableHeadData?.align === 'center',
                        tar: tableHeadData?.align === 'right',
                        vat: tableHeadData?.verticalAlign === 'top',
                      }"></th>
                  </template>
                </tr>
              </thead>
              <tbody>
                <template v-for="(tableBodyData, tableBodyId) in data?.modelTableTrs" :key="tableBodyId">
                  <tr>
                    <template v-for="(tdData, tdId) in tableBodyData.modelTableTds" :key="tdId">
                      <td v-if="tdId !== 0 || tdData.tdValue" :rowspan="tdId === 0
                        ? tableBodyData.spanIndex
                        : null
                        " :data-title="tdId !== 0 && tdId !== 1
                          ? data?.modelTableHeads?.find(
                            (item) => item.thId === tdData.thId
                          )?.thTitle
                          : null
                          " :class="{
                            tal: data?.modelTableHeads[tdId]?.align === 'left',
                            tac: data?.modelTableHeads[tdId]?.align === 'center',
                            tar: data?.modelTableHeads[tdId]?.align === 'right',
                            vat:
                              data?.modelTableHeads[tdId]?.verticalAlign ===
                              'top',
                          }">
                        <div class="rwdTableContent" v-html="editFormat(
                          tdId !== 0 && tdId !== 1
                            ? data?.modelTableHeads?.find(
                              (item) => item.thId === tdData.thId
                            )?.thTitle
                            : null
                        )
                          "></div>
                        <div class="tableContent" v-html="editFormat(tdData.tdValue)"></div>
                      </td>
                    </template>
                  </tr>
                </template>
              </tbody>
            </table>
          </figure>
        </template>
        <template v-if="data?.tableType === '5'">
          <figure class="guildTable E" :class="{ afterSpace: data?.afterSpace }">
            <table>
              <thead>
                <tr>
                  <template v-for="(
tableHeadData, tableHeadId
                    ) in data?.modelTableHeads" :key="tableHeadId">
                    <th :class="{
                      tal: tableHeadData?.align === 'left',
                      tac: tableHeadData?.align === 'center',
                      tar: tableHeadData?.align === 'right',
                      vat: tableHeadData?.verticalAlign === 'top',
                    }" scope="col" :width="tableHeadData?.thWidth
                      ? `${tableHeadData?.thWidth}%`
                      : null
                      " v-html="editFormat(tableHeadData?.thTitle)"></th>
                  </template>
                </tr>
              </thead>
              <tbody>
                <template v-for="(tableBodyData, tableBodyId) in data?.modelTableTrs" :key="tableBodyId">
                  <tr>
                    <template v-for="(tdData, tdId) in tableBodyData.modelTableTds" :key="tdId">
                      <td v-if="tdId !== 0 || tdData.tdValue" :rowspan="tdId === 0
                        ? tableBodyData.spanIndex
                        : null
                        " :data-title="tdId !== 0 && tdId !== 1
                          ? data?.modelTableHeads?.find(
                            (item) => item.thId === tdData.thId
                          )?.thTitle
                          : null
                          " :class="{
                            tal: data?.modelTableHeads[tdId]?.align === 'left',
                            tac: data?.modelTableHeads[tdId]?.align === 'center',
                            tar: data?.modelTableHeads[tdId]?.align === 'right',
                            vat:
                              data?.modelTableHeads[tdId]?.verticalAlign ===
                              'top',
                          }">
                        <div class="rwdTableContent" v-html="editFormat(
                          tdId !== 0 && tdId !== 1
                            ? data?.modelTableHeads?.find(
                              (item) => item.thId === tdData.thId
                            )?.thTitle
                            : null
                        )
                          "></div>
                        <div class="tableContent" v-html="editFormat(tdData.tdValue)"></div>
                      </td>
                    </template>
                  </tr>
                </template>
              </tbody>
            </table>
          </figure>
        </template>
        <template v-if="data?.tableType === '6'">
          <div class="editTable" v-html="cleanFormat(data?.editorContent)"></div>
        </template>
      </template>

      <template v-if="data?.type === '09'">
        <p class="guildTitle A" v-if="data?.titleType === '1'" :class="{ afterSpace: data?.afterSpace }">
          {{ data?.title }}
        </p>
        <p class="guildTitle B" v-if="data?.titleType === '2'" :class="{ afterSpace: data?.afterSpace }">
          {{ data?.title }}
        </p>
        <p class="guildTitle C" v-if="data?.titleType === '3'" :class="{ afterSpace: data?.afterSpace }">
          {{ data?.title }}
        </p>
        <p class="guildTitle D" v-if="data?.titleType === '4'" :class="{ afterSpace: data?.afterSpace }">
          {{ data?.title }}
        </p>
        <p class="guildTitle E" v-if="data?.titleType === '5'" :class="{ afterSpace: data?.afterSpace }">
          {{ data?.title }}
        </p>
      </template>
    </template>
  </div>
</template>
