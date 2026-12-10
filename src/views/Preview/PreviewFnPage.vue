<script setup>
import { ref, onMounted, watch } from "vue";
import { storeToRefs } from "pinia";
import { usePreview } from "@/stores/Preview";
import { useStructure } from "@/stores/Structure";
import { useCommonData } from "@/stores/common";
import { useStewardshipPrincipleLink } from "@/stores/FnPage/StewardshipPrincipleLink";
import { thousandTrans } from "@/assets/Javascript";
import Time from "@/views/Preview/Time.vue";
import Chart from "chart.js/auto";
import ChartDataLabels from "chartjs-plugin-datalabels";

import SvgImg from "@/components/Svg.vue";

const store_preview = usePreview();
const store_structure = useStructure();
const {
  dataBox,
  shareholderStructureData,
  postFileTempParam,
  fileTempUrl,
  deleteFileTempParam,
  temporaryTtorageData
} = storeToRefs(store_preview);
const { param_get, data_get } = storeToRefs(store_structure);
const {
  getMenu,
  getShareholderStructure,
  getFileTemp,
  deleteFileTemp,
  getTemporaryTtorage,
} = store_preview;
const { getUnit } = store_structure;
const store_link = useStewardshipPrincipleLink();
const { data_link_get } = storeToRefs(store_link);
const { getStewardshipPrincipleLink } = store_link;

const preType = ref();
const preData = ref();
const preFileData = ref();
const preLvData = ref();
const preDataType = ref();
const previewBackStageId = ref();
const bread = ref([]);
const language = ref(0);
const renderData = ref([]);
const imgPath = ref("");
const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const timeData = ref([]);
const imgFocus = ref(null);
const rwdPhoto = ref({
  path: "",
  alt: "",
  switch: false,
});
const ctxData = ref({
  labels_CN: [],
  labels_ENG: [],
  data: [],
});
let chart;

// Shareholder
const store_common = useCommonData();
const { dropdown_shareholderType, dropdown_programModelPath, programModelId } =
  storeToRefs(store_common);
const { getDropdownShareholderType, getDropdownProgramModelPath } =
  store_common;

onMounted(async () => {
  preType.value = JSON.parse(localStorage.getItem("previewType")); // 1 => 程式頁編號
  programModelId.value = preType.value;
  if (localStorage.getItem("previewDataId")) {
    const id = JSON.parse(localStorage.getItem("previewDataId"));
    await Promise.all([
      getMenu(),
      getDropdownShareholderType(),
      getDropdownProgramModelPath(),
      deletePDF(),
      getTemporaryTtorage(parseInt(id))
    ]);
    const str = temporaryTtorageData.value;
    preFileData.value = JSON.parse(str);
  } else {
    await Promise.all([
      getMenu(),
      getDropdownShareholderType(),
      getDropdownProgramModelPath(),
      deletePDF(),
    ]);
    preFileData.value = JSON.parse(localStorage.getItem("previewFileData"));
  }

  preData.value = JSON.parse(localStorage.getItem("previewData"));
  preLvData.value = JSON.parse(localStorage.getItem("lvData"));
  preDataType.value = JSON.parse(localStorage.getItem("previewDataType"));
  previewBackStageId.value = JSON.parse(
    localStorage.getItem("previewBackStageId")
  );

  createFnPage();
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
});

watch(language, async () => {
  if (preType.value === 21) {
    chart.data.labels =
      language.value === 0 ? ctxData.value.labels_CN : ctxData.value.labels_ENG;
    chart.update();
  }
});

// 程式頁資料
const createFnPage = async () => {
  switch (preType.value) {
    case 1:
      beforeMixFile();
      break;
    case 2:
      break;
    case 3:
      break;
    case 4:
      break;
    case 5:
      break;
    case 6:
      break;
    case 7:
      break;
    case 8:
      await getStewardshipPrincipleLink();
      break;
    case 9:
      break;
    case 10:
      break;
    case 11:
      preData.value.directorResolutionContent.forEach((item) => {
        item.content_CN = item.content_CN.split("\n");
        item.content_ENG = item.content_ENG.split("\n");
      });
      preData.value.directorResolutionContent.reverse();
      break;
    case 12:
      break;
    case 13:
      beforeMixFile();
      judgeMp3();
      break;
    case 14:
      timeDataCreator();
      break;
    case 15:
      break;
    case 16:
      break;
    case 17:
      break;
    case 18:
      break;
    case 19:
      break;
    case 20:
      break;
    case 21:
      ctxData.value = {
        labels_CN: [],
        labels_ENG: [],
        data: [],
      };
      const format = (str) => {
        let res = str;
        const loop = () => {
          if (res.search(" ") !== -1) {
            res = res.replace(" ", "\n");
            loop();
          }
        };
        loop();
        return res;
      };
      const add = preData.value.shareholderStructureContents.reduce((a, b) =>
        typeof a === "number"
          ? a + Number(b.shareholding)
          : Number(a.shareholding) + Number(b.shareholding)
      );
      preData.value.shareholderStructureContents.forEach((item) => {
        item.shareholdingRate = (
          (Number(item.shareholding) / add) *
          100
        ).toFixed(2);
        if (item.shareholdingRate !== 100) {
          ctxData.value.labels_CN.push(item.shareholderStructureName_CN);
          ctxData.value.labels_ENG.push(
            format(item.shareholderStructureName_ENG)
          );
          ctxData.value.data.push(item.shareholdingRate);
        }
      });
      createCtx();
      break;
    default:
      break;
  }
};

const beforeMixFile = () => {
  let res = {};
  preFileData.value.forEach((item) => {
    if (item.file_CN?.filePath) {
      if (res.file_CN) {
        res.file_CN.push(item.file_CN);
      } else {
        res.file_CN = [item.file_CN];
      }
    } else if (item.file_CN?.fileBase64String) {
      if (res.file_CN) {
        res.file_CN.push(item.file_CN);
      } else {
        res.file_CN = [item.file_CN];
      }
    }

    if (item.file_ENG?.filePath) {
      if (res.file_ENG) {
        res.file_ENG.push(item.file_ENG);
      } else {
        res.file_ENG = [item.file_ENG];
      }
    } else if (item.file_ENG?.fileBase64String) {
      if (res.file_ENG) {
        res.file_ENG.push(item.file_ENG);
      } else {
        res.file_ENG = [item.file_ENG];
      }
    }
  });
  preData.value.file_CN = res.file_CN;
  preData.value.file_ENG = res.file_ENG;
  renderData.value.push(preData.value);
  createMixFile(renderData.value, language.value);
};

const createMixFile = (data, language) => {
  if (data) {
    data.forEach((eachItem, id) => {
      if (
        (eachItem.file_CN?.length ?? 0) > (eachItem.file_ENG?.length ?? 0) ||
        (eachItem.file_CN?.length ?? 0) === (eachItem.file_ENG?.length ?? 0)
      ) {
        eachItem.mixFile = eachItem.file_CN.map((item) => {
          const target = eachItem.file_ENG?.find(
            (findItem) => findItem.groupNumber === item.groupNumber
          );
          if (language === 1 && !target) return;
          if (target) {
            return {
              groupNumber: item.groupNumber,
              fileName_CN: item.fileName,
              fileName_EN: target.fileName ?? "",
              filePath_CN: item.filePath
                ? item.filePath
                : item.fileBase64String,
              filePath_EN: target.filePath ?? "",
              titleCN: item.title,
              titleENG: target.title ?? "",
              fileBase64StringCN: item.fileBase64String,
              fileTypeCN: item.fileType,
              fileBase64StringEN: target?.fileBase64String,
              fileTypeEN: target?.fileType,
            };
          } else {
            return {
              groupNumber: item.groupNumber,
              fileName_CN: item.fileName,
              filePath_CN: item.filePath
                ? item.filePath
                : item.fileBase64String,
              titleCN: item.title,
              fileBase64String: item.fileBase64String,
              fileType: item.fileType,
              fileBase64StringCN: item.fileBase64String,
              fileTypeCN: item.fileType,
              fileBase64StringEN: target?.fileBase64String,
              fileTypeEN: target?.fileType,
            };
          }
        });
      } else if (
        (eachItem.file_CN?.length ?? 0) < (eachItem.file_ENG?.length ?? 0)
      ) {
        eachItem.mixFile = eachItem.file_ENG.map((item) => {
          const target = eachItem.file_CN?.find(
            (findItem) => findItem.groupNumber === item.groupNumber
          );
          if (language === 1 && !target) return;
          if (target) {
            return {
              groupNumber: item.groupNumber,
              fileName_CN: target.fileName ?? "",
              fileName_EN: item.fileName,
              filePath_CN: target.filePath ?? "",
              filePath_EN: item.filePath
                ? item.filePath
                : item.fileBase64String,
              titleCN: target.title ?? "",
              titleENG: item.title,
              fileBase64StringCN: item.fileBase64String,
              fileTypeCN: item.fileType,
              fileBase64StringEN: target?.fileBase64String,
              fileTypeEN: target?.fileType,
            };
          } else {
            return {
              groupNumber: item.groupNumber,
              fileName_EN: item.fileName,
              filePath_EN: item.filePath
                ? item.filePath
                : item.fileBase64String,
              titleENG: item.title,
              fileBase64StringCN: item.fileBase64String,
              fileTypeCN: item.fileType,
              fileBase64StringEN: target?.fileBase64String,
              fileTypeEN: target?.fileType,
            };
          }
        });
      }

      if (eachItem.mixFile) {
        eachItem.mixFile = eachItem.mixFile.filter((item) => item);
        eachItem.mixFile.sort((a, b) => a.groupNumber - b.groupNumber);
      }
    });
  }
};

const judgeMp3 = () => {
  if (preData.value.mixFile?.length > 0) {
    preData.value.mixFile.forEach((fileItem) => {
      if (
        fileItem.filePath_CN?.substr(-3, 3) === "mp3" ||
        fileItem.filePath_EN?.substr(-3, 3) === "mp3"
      ) {
        fileItem.isMp3 = true;
      }
    });
  }
};

const timeDataCreator = () => {
  timeData.value = [];
  const createMonth = (item) => {
    if (item.endDate) {
      const res = [];
      let count = new Date(item.endDate).getMonth() + 1;
      let end = new Date(item.startDate).getMonth() + 1;

      const loop = () => {
        if (count >= end) {
          res.push(count);
          count--;
          loop();
        } else {
          return;
        }
      };

      loop();

      return res.reverse();
    } else {
      return [new Date(item.startDate).getMonth() + 1];
    }
  };

  const timeDataJudge = (item, isTop) => {
    if (isTop) {
      if (
        item.calendarType === "01" ||
        item.calendarType === "02" ||
        item.calendarType === "03" ||
        item.calendarType === "04" ||
        item.calendarType === "10"
      ) {
        return false;
      } else {
        return true;
      }
    } else {
      if (
        item.calendarType === "01" ||
        item.calendarType === "02" ||
        item.calendarType === "03" ||
        item.calendarType === "04"
      ) {
        return 0;
      } else if (item.calendarType === "05" || item.calendarType === "06") {
        return 1;
      } else {
        return 2;
      }
    }
  };

  if (preData.value.startDate) {
    if (preData.value.calendarType) {
      timeData.value.push({
        month: createMonth(preData.value),
        title: preDataType.value[language.value === 0 ? "text_CN" : "text_ENG"],
        isTop: timeDataJudge(preData.value, true),
        color: timeDataJudge(preData.value, false),
        hasCorners: preData.value.calendarType !== "07",
      });
    }
  }
};

const dateFactory = (data) => {
  const zero = (val) => (val < 10 ? `0${val}` : val);

  if (data?.startDate && data?.endDate) {
    return `${zero(new Date(data.startDate).getMonth() + 1)}/${zero(
      new Date(data.startDate).getDate()
    )}~${zero(new Date(data.endDate).getMonth() + 1)}/${zero(
      new Date(data.endDate).getDate()
    )}`;
  } else {
    return `${zero(new Date(data?.startDate).getMonth() + 1)}/${zero(
      new Date(data?.startDate).getDate()
    )}`;
  }
};

const decimalPoint = (e) => {
  let str = e.toString();
  switch (str.length) {
    case 1:
      return `${str}.00`;
    case 3:
      return `${str}0`;
    default:
      return str;
  }
};

const urlTrans = (URL) => {
  if (!URL) return;
  const youtubeID = URL.split("/").at(-1).split("=").at(-1);
  return "https://img.youtube.com/vi/" + youtubeID + "/0.jpg";
};

const zero = (e) => (e < 10 ? `0${e}` : e);

const dateFormatWithZero = (e) =>
  `${zero(e.getFullYear())}/${zero(e.getMonth() + 1)}/${zero(e.getDate())}`;

const photoEvent = (data, hover) => {
  if (data?.img?.fileBase64String || data?.img?.filePath) {
    if (hover === "enter") {
      if (window.innerWidth > 1023) {
        imgFocus.value = imgFocus.value === 0 ? null : 0;
      }
    } else if (hover === "leave") {
      if (window.innerWidth > 1023) {
        imgFocus.value = null;
      }
    } else {
      rwdPhoto.value.path = data.img.fileBase64String
        ? data.img.fileBase64String
        : data.img.filePath;
      rwdPhoto.value.alt = data.img.fileName;
      rwdPhoto.value.switch = true;
    }
  }
};

const closeEvent = (e) => {
  if (e.target.classList[0] === "popupBox") {
    rwdPhoto.value.switch = false;
  }
};

const createCtx = () => {
  Chart.register(ChartDataLabels);
  let ctx = document.getElementById("chart");
  chart = new Chart(ctx, {
    type: "doughnut",
    data: {
      display: true,
      labels:
        language.value === 0
          ? ctxData.value.labels_CN
          : ctxData.value.labels_ENG,
      datasets: [
        {
          display: true,
          label: "股東結構",
          data: ctxData.value.data,
          backgroundColor: [
            "#FDE08F",
            "#FFCF00",
            "#FF9900",
            "#A75F03",
            "#E86B0C",
            "#FF9B71",
            "#A52F30",
            "#FF5C4D",
            "#FFBDB7",
            "#D69128",
          ],
        },
      ],
    },
    datalabels: {
      labels: {
        display: true,
      },
    },
    options: {
      responsive: false,
      plugins: {
        legend: {
          display: false,
        },
        datalabels: {
          color: "#211614",
          font: {
            weight: "bold",
            size: 13,
            lineHeight: 1.5,
          },
          offset: 6,
          padding: 0,
          align: "end",
          anchor: "end",
          display: true,
          textAlign: "center",
          labels: {
            value: {
              display: true,
              formatter: (value, ctx) =>
                `${ctx?.chart?.data?.labels[ctx.dataIndex]}\n${value}%`,
            },
          },
        },
      },
      layout: {
        padding: 100,
      },
    },
  });
};

const dateFormat = (date) => {
  return `${date.toLocaleString("en-US", {
    month: "long",
  })} ${date.getDate()}, ${date.getFullYear()}`;
};

const pdfUrlFormat = async (data, situation) => {
  // debugger
  const urlCreate = async (path) => {
    if (situation === 0) {
      if (path.fileTypeCN !== "pdf") {
        window.open(path.filePath_CN, "_blank");
        return;
      } else if (!path.fileBase64StringCN) {
        window.open(path.filePath_CN, "_blank");
        return
      }

      postFileTempParam.value.fileBase64String = path.fileBase64StringCN;
      postFileTempParam.value.fileName = path.fileName_CN;
    } else if (situation === 1) {
      if (path.fileTypeEN !== "pdf") {
        window.open(path.filePath_EN, "_blank");
        return;
      } else if (!path.fileBase64StringEN) {
        window.open(path.filePath_EN, "_blank");
      }

      postFileTempParam.value.fileBase64String = path.fileBase64StringEN;
      postFileTempParam.value.fileName = path.fileName_EN;
    } else {
      if (path.fileType !== "pdf") {
        if (
          preType.value === 15 &&
          (path.fileType === "docx" || path.fileType === "doc")
        ) {
          window.open(path.filePath, "_parent");
        } else {
          window.open(path.filePath, "_blank");
        }
        return;
      } else if (!path.fileBase64String) {
        window.open(path.filePath, "_blank");
      }

      postFileTempParam.value.fileBase64String = path.fileBase64String;
      postFileTempParam.value.fileName = path.fileName;
    }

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
</script>

<template>
  <div class="previewBox preview" :class="{ EN: language === 1 }">
    <div
      class="popupBox"
      :class="{ focus: rwdPhoto.switch }"
      @click.stop="closeEvent"
    >
      <div class="popup">
        <a
          href="javascript:;"
          class="close"
          title="close"
          @click="rwdPhoto.switch = false"
        >
          <img
            src="@/assets/images/preview/close_b.svg"
            width="16"
            height="16"
          />
        </a>
        <img :src="rwdPhoto.path" :alt="rwdPhoto.alt" />
      </div>
    </div>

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
          <a href="javascript:;"><SvgImg name="breadHome"></SvgImg></a>
          <template v-for="(item, index) in bread">
            <span>/</span>
            <template v-if="index == bread.length - 1">
              <b>{{
                language === 0 ? item.text_CN : item.text_ENG
              }}</b></template
            >
            <template v-else>{{
              language === 0 ? item.text_CN : item.text_ENG
            }}</template>
          </template>
        </div>
      </div>
    </div>

    <template v-if="preType === 1">
      <div>
        <div class="boxContent inBox">
          <div
            class="editArea guideline"
            :class="language === 0 ? 'CN' : 'ENG'"
          >
            <template v-for="(data, id) in renderData" :key="id">
              <figure class="guildTable A mb15">
                <table>
                  <thead>
                    <tr>
                      <th scope="col" class="keep" colspan="2">
                        {{
                          (dropdown_shareholderType?.find(
                            (item) => item.value === data.shareholderNameType
                          ))[language === 0 ? "text_CN" : "text_ENG"]
                        }}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td class="w250 rwdSmall">
                        {{ language === 0 ? "日期" : "Date" }}
                      </td>
                      <td>
                        <template v-if="language === 0">
                          {{
                            data.date
                              ? `${new Date(data.date).getFullYear()}年${
                                  new Date(data.date).getMonth() + 1
                                }月${new Date(data.date).getDate()}日`
                              : ""
                          }}
                        </template>
                        <template v-else>
                          {{
                            data.date
                              ? new Date(data.date).toLocaleDateString()
                              : ""
                          }}
                        </template>
                      </td>
                    </tr>
                    <tr>
                      <td>{{ language === 0 ? "時間" : "Time" }}</td>
                      <td>{{ data.time }}</td>
                    </tr>
                    <tr>
                      <td>{{ language === 0 ? "會場" : "Venue" }}</td>
                      <td>
                        {{ language === 0 ? data.venue_CN : data.venue_ENG }}
                      </td>
                    </tr>
                    <tr>
                      <td>{{ language === 0 ? "地點" : "Location" }}</td>
                      <td>
                        {{
                          language === 0 ? data.location_CN : data.location_ENG
                        }}
                      </td>
                    </tr>
                    <tr v-if="data.meetingLink">
                      <td>
                        {{
                          language === 0
                            ? "線上會議連結"
                            : "Online meeting link"
                        }}
                      </td>
                      <td>
                        <a
                          :href="data.meetingLink"
                          class="underline c_org"
                          :title="
                            language === 0
                              ? data.meetingLinkTitle_CN
                              : data.meetingLinkTitle_ENG
                          "
                          >{{
                            language === 0
                              ? data.meetingLinkTitle_CN
                              : data.meetingLinkTitle_ENG
                          }}</a
                        >
                      </td>
                    </tr>
                    <tr>
                      <td class="keep">
                        {{ language === 0 ? "最後過戶日" : "Record Date" }}
                      </td>
                      <td>
                        <template v-if="language === 0">
                          {{
                            data.lastTransferDate
                              ? `${new Date(
                                  data.lastTransferDate
                                ).getFullYear()}年${
                                  new Date(data.lastTransferDate).getMonth() + 1
                                }月${new Date(
                                  data.lastTransferDate
                                ).getDate()}日`
                              : ""
                          }}
                        </template>
                        <template v-else>
                          {{
                            data.lastTransferDate
                              ? new Date(
                                  data.lastTransferDate
                                ).toLocaleDateString()
                              : ""
                          }}
                        </template>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        {{ language === 0 ? "董事改(輔)選否" : "Election" }}
                      </td>
                      <td>
                        {{
                          data.isDirectorReelection
                            ? language === 0
                              ? "是"
                              : "Yes"
                            : language === 0
                            ? "否"
                            : "No"
                        }}
                      </td>
                    </tr>
                    <tr>
                      <td>
                        {{
                          language === 0
                            ? "表決權行使方式"
                            : "Exercise the voting right at a meeting"
                        }}
                      </td>
                      <td>
                        {{
                          language === 0
                            ? data.votingMethod_CN
                            : data.votingMethod_ENG
                        }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </figure>
              <div
                class="btnBox tc dBlock"
                v-if="
                  language === 0
                    ? data.shareholderLinksBackStage[0]?.link_CN
                    : data.shareholderLinksBackStage[0]?.link_ENG
                "
              >
                <template
                  v-for="(linkData, linkId) in data.shareholderLinksBackStage"
                  :key="linkId"
                >
                  <a
                    target="_blank"
                    class="btn roundType eng gap0"
                    :href="
                      language === 0 ? linkData.link_CN : linkData.link_ENG
                    "
                    :title="
                      language === 0
                        ? linkData.linkTitle_CN
                        : linkData.linkTitle_ENG
                    "
                    >{{
                      language === 0
                        ? linkData.linkTitle_CN
                        : linkData.linkTitle_ENG
                    }}<SvgImg name="video"
                  /></a>
                </template>
              </div>

              <div :class="{ afterSpace: id + 1 !== renderData.length }">
                <template v-if="data?.mixFile?.length > 0">
                  <div class="guildTitle A">
                    {{ language === 0 ? "相關文件" : "File" }}
                  </div>
                  <ul class="dwListFile" v-if="data.mixFile">
                    <li
                      v-for="(fileData, fileId) in data.mixFile"
                      :key="fileId"
                    >
                      <a
                        v-if="fileData?.filePath_CN && language === 0"
                        href="javascript:;"
                        :title="fileData.fileName_CN"
                        @click="pdfUrlFormat(fileData, 0)"
                      >
                        <p>{{ fileData?.titleCN }}</p>
                      </a>

                      <a
                        v-if="fileData?.filePath_EN && language === 1"
                        href="javascript:;"
                        :title="fileData.fileName_EN"
                        @click="pdfUrlFormat(fileData, 1)"
                      >
                        <p>{{ fileData?.titleENG }}</p>
                      </a>
                    </li>
                  </ul>
                </template>
                <p class="listEmpty" v-else>
                  {{ language === 0 ? "- 無資料 -" : "- No Data -" }}
                </p>
              </div>
            </template>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 2">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <p class="tabTitle">
              {{ preData?.year }}{{ language === 0 ? "年" : "" }}
            </p>

            <div class="secDwBox">
              <ul class="secDwList">
                <li class="oUnset">
                  <a
                    v-if="preFileData?.CN?.file?.filePath && language === 0"
                    href="javascript:;"
                    :title="preFileData?.CN?.file?.fileName"
                    @click="pdfUrlFormat(preFileData?.CN?.file)"
                    >{{ preData?.title_CN }}</a
                  >
                  <a
                    v-if="preFileData?.ENG?.file?.filePath && language === 1"
                    href="javascript:;"
                    :title="preFileData?.ENG?.file?.fileName"
                    @click="pdfUrlFormat(preFileData?.ENG?.file)"
                    >{{ preData?.title_ENG }}</a
                  >
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 3">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <div class="dwBox">
              <div>
                <div class="fullTitle outType">
                  {{ language === 0 ? `${preData?.year}年` : preData?.year }}
                </div>
                <ul class="dwListFile">
                  <li>
                    <a
                      v-if="preFileData?.CN?.file?.filePath && language === 0"
                      href="javascript:;"
                      :title="
                        preFileData?.CN?.file?.fileName
                          ? preFileData?.CN?.file?.fileName
                          : '內部控制制度聲明書-中文版下載(另開視窗)'
                      "
                      @click="pdfUrlFormat(preFileData?.CN?.file)"
                    >
                      <p>{{ preData.title_CN }}</p>
                    </a>
                    <a
                      v-if="preFileData?.ENG?.file?.filePath && language === 1"
                      href="javascript:;"
                      :title="
                        preFileData?.ENG?.file?.fileName
                          ? preFileData?.ENG?.file?.fileName
                          : 'Internal Control System Declaration-English Version Download(Open Another Window)'
                      "
                      @click="pdfUrlFormat(preFileData?.ENG?.file)"
                    >
                      <p>{{ preData.title_ENG }}</p>
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 4">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <ul class="classificationList">
              <li>
                <p class="classificationTitleBox">
                  <SvgImg name="report" />{{
                    language === 0
                      ? preDataType?.text_CN
                      : preDataType?.text_ENG
                  }}
                </p>
                <ul class="reportList">
                  <template
                    v-if="preFileData?.CN?.file?.filePath && language === 0"
                  >
                    <li>
                      <a
                        href="javascript:;'
                        "
                        :title="
                          preFileData?.CN?.file?.fileName
                            ? preFileData?.CN?.file?.fileName
                            : '報告書-中文版下載(另開視窗)'
                        "
                        @click="pdfUrlFormat(preFileData?.CN?.file)"
                      >
                        <div class="imgBox">
                          <img
                            :src="preFileData?.CN?.cover?.filePath"
                            :alt="preFileData?.CN?.cover?.fileName"
                            v-if="preFileData?.CN?.cover?.filePath"
                          />
                          <p v-else></p>
                        </div>
                        <p class="title">
                          {{
                            language === 0
                              ? preData.title_CN
                              : preData.title_ENG
                          }}
                        </p>
                      </a>
                    </li>
                  </template>
                  <template
                    v-if="preFileData?.ENG?.file?.filePath && language === 1"
                  >
                    <li>
                      <a
                        href="javascript:;"
                        :title="
                          preFileData?.CN?.file?.fileName
                            ? preFileData?.CN?.file?.fileName
                            : 'Reports-English Version Download(Open Another Window)'
                        "
                        @click="pdfUrlFormat(preFileData?.ENG?.file)"
                      >
                        <div class="imgBox">
                          <img
                            :src="preFileData?.ENG?.cover?.filePath"
                            :alt="preFileData?.ENG?.cover?.fileName"
                            v-if="preFileData?.ENG?.cover?.filePath"
                          />
                          <p v-else></p>
                        </div>
                        <p class="title">
                          {{
                            language === 0
                              ? preData.title_CN
                              : preData.title_ENG
                          }}
                        </p>
                      </a>
                    </li>
                  </template>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 5">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <ul class="classificationList">
              <li>
                <p class="classificationTitleBox">
                  <SvgImg name="report" />{{
                    language === 0 ? "年報" : "Annual Report"
                  }}
                </p>
                <ul class="reportList">
                  <template
                    v-if="preFileData?.CN?.file?.filePath && language === 0"
                  >
                    <li>
                      <a
                        href="javascript:;"
                        title="公司年報-中文版下載(另開視窗)"
                        @click="pdfUrlFormat(preFileData?.CN?.file)"
                      >
                        <div class="imgBox">
                          <img
                            :src="preFileData?.CN?.cover?.filePath"
                            :alt="preFileData?.CN?.cover?.fileName"
                            v-if="preFileData?.CN?.cover?.filePath"
                          />
                          <p v-else></p>
                        </div>
                        <p class="title">
                          {{
                            language === 0
                              ? preData.title_CN
                              : preData.title_ENG
                          }}
                        </p></a
                      >
                    </li>
                  </template>
                  <template v-else-if="preData?.link_CN && language === 0">
                    <li>
                      <a
                        class="linkIcon"
                        :href="
                          preData?.link_CN ? preData?.link_CN : 'javascript:;'
                        "
                        :title="preData?.title_CN"
                        target="_blank"
                      >
                        <div class="imgBox">
                          <img
                            :src="preFileData?.CN?.cover?.filePath"
                            :alt="preFileData?.CN?.cover?.fileName"
                            v-if="preFileData?.CN?.cover?.filePath"
                          />
                          <p v-else></p>
                        </div>
                        <p class="title">
                          {{
                            language === 0
                              ? preData.title_CN
                              : preData.title_ENG
                          }}
                        </p></a
                      >
                    </li>
                  </template>
                  <template
                    v-if="preFileData?.ENG?.file?.filePath && language === 1"
                  >
                    <li>
                      <a
                        href="javascript:;"
                        title="Annual Report-English Version Download(Open Another Window)"
                        @click="pdfUrlFormat(preFileData?.ENG?.file)"
                      >
                        <div class="imgBox">
                          <img
                            :src="preFileData?.ENG?.cover?.filePath"
                            :alt="preFileData?.ENG?.cover?.fileName"
                            v-if="preFileData?.ENG?.cover?.filePath"
                          />
                          <p v-else></p>
                        </div>
                        <p class="title">
                          {{
                            language === 0
                              ? preData.title_CN
                              : preData.title_ENG
                          }}
                        </p></a
                      >
                    </li>
                  </template>
                  <template v-else-if="preData?.link_ENG && language === 1">
                    <li>
                      <a
                        class="linkIcon"
                        :href="
                          preData?.link_ENG ? preData?.link_ENG : 'javascript:;'
                        "
                        :title="preData?.title_ENG"
                        target="_blank"
                      >
                        <div class="imgBox">
                          <img
                            :src="preFileData?.ENG?.cover?.filePath"
                            :alt="preFileData?.ENG?.cover?.fileName"
                            v-if="preFileData?.ENG?.cover?.filePath"
                          />
                          <p v-else></p>
                        </div>
                        <p class="title">
                          {{
                            language === 0
                              ? preData.title_CN
                              : preData.title_ENG
                          }}
                        </p></a
                      >
                    </li>
                  </template>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 6">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <div class="dwBox">
              <div>
                <div class="fullTitle outType">
                  {{ language === 0 ? `${preData?.year}年` : preData?.year }}
                </div>
                <ul class="dwListFile">
                  <li>
                    <a
                      v-if="preFileData?.CN?.file?.filePath && language === 0"
                      href="javascript:;"
                      :title="
                        preFileData?.CN?.file?.fileName
                          ? preFileData?.CN?.file?.fileName
                          : '內部控制制度聲明書-中文版下載(另開視窗)'
                      "
                      @click="pdfUrlFormat(preFileData?.CN?.file)"
                    >
                      <p>{{ preData.title_CN }}</p>
                    </a>
                    <a
                      v-if="preFileData?.ENG?.file?.filePath && language === 1"
                      href="javascript:;"
                      :title="
                        preFileData?.ENG?.file?.fileName
                          ? preFileData?.ENG?.file?.fileName
                          : 'Internal Control System Declaration-English Version Download(Open Another Window)'
                      "
                      @click="pdfUrlFormat(preFileData?.ENG?.file)"
                    >
                      <p>{{ preData.title_ENG }}</p>
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 7">
      <div>
        <div class="boxContent inBox">
          <div class="guideline" :class="language === 0 ? 'CN' : 'ENG'"></div>
        </div>
      </div>
    </template>
    <template v-if="preType === 8">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <div class="secDwBox">
              <p class="secDwBoxTitle">
                {{ preData?.year }}{{ language === 0 ? "年" : "" }}
              </p>
              <ul class="secDwList">
                <li class="oUnset">
                  <a
                    v-if="preFileData?.CN?.file?.filePath && language === 0"
                    href="javascript:;"
                    :title="preFileData?.CN?.file?.fileName"
                    @click="pdfUrlFormat(preFileData?.CN?.file)"
                    >{{ preData?.title_CN }}</a
                  >
                  <a
                    v-if="preFileData?.ENG?.file?.filePath && language === 1"
                    href="javascript:;"
                    :title="preFileData?.ENG?.file?.fileName"
                    @click="pdfUrlFormat(preFileData?.ENG?.file)"
                    >{{ preData?.title_ENG }}</a
                  >
                </li>
              </ul>
            </div>
            <div
              class="btnBox column"
              v-if="
                data_link_get?.stewardshipPrincipleLinkData?.find((item) =>
                  language === 0 ? item.link_CN : item.link_ENG
                )
              "
            >
              <template
                v-for="(
                  data, id
                ) in data_link_get?.stewardshipPrincipleLinkData"
                :key="id"
              >
                <a
                  v-if="language === 0 ? data.link_CN : data.link_ENG"
                  :href="language === 0 ? data.link_CN : data.link_ENG"
                  target="_blank"
                  :title="
                    language === 0 ? data.linkTitle_CN : data.linkTitle_ENG
                  "
                  class="linkBtn"
                  >{{ language === 0 ? data.linkTitle_CN : data.linkTitle_ENG
                  }}<b></b
                ></a>
              </template>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 9">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <div class="secDwBox">
              <p class="secDwBoxTitle">
                {{
                  language === 0 ? preDataType?.text_CN : preDataType?.text_ENG
                }}
              </p>
              <ul class="secDwList">
                <li class="oUnset">
                  <a
                    v-if="preFileData?.CN?.file?.filePath && language === 0"
                    href="javascript:;"
                    :title="preFileData?.CN?.file?.fileName"
                    @click="pdfUrlFormat(preFileData?.CN?.file)"
                    >{{ preData?.title_CN }}</a
                  >
                  <a
                    v-if="preFileData?.ENG?.file?.filePath && language === 1"
                    href="javascript:;"
                    :title="preFileData?.ENG?.file?.fileName"
                    @click="pdfUrlFormat(preFileData?.ENG?.file)"
                    >{{ preData?.title_ENG }}</a
                  >
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 10">
      <div>
        <div class="boxContent inBox">
          <div class="guideline" :class="language === 0 ? 'CN' : 'ENG'"></div>
        </div>
      </div>
    </template>
    <template v-if="preType === 11">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <div class="BoardOfDirectorsBox" :class="{ EN: language === 1 }">
              <div class="list">
                <div class="editTitle mb15">
                  {{ preData?.year }}{{ language === 0 ? "年" : "" }}
                </div>
                <template
                  v-for="(i, contentId) in preData?.directorResolutionContent"
                  :key="contentId"
                >
                  <div class="list_s">
                    <div class="title">
                      {{ language === 0 ? i.subTitle_CN : i.subTitle_ENG }}
                    </div>
                    <div class="pList">
                      <template
                        v-for="(e, index) in language === 0
                          ? i.content_CN
                          : i.content_ENG"
                        :key="index"
                      >
                        <p>{{ e }}</p>
                      </template>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 12">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <ul class="accountingList">
              <li>
                <p class="accountingMainTitle">
                  {{
                    language === 0
                      ? preData?.month
                      : monthNames[preData?.month - 1]
                  }}
                  {{ language === 0 ? "月" : "" }}
                </p>
                <ul>
                  <li :class="{ EN: language === 1 }">
                    <div class="accountingItem">
                      <div class="box">
                        <div>
                          <p class="accountingItemTitle">
                            <template v-if="language === 0">
                              合併營業收益(千元)
                            </template>
                            <template v-else>
                              Revenue and gains <br />
                              (In thousands of NTD)
                            </template>
                          </p>
                          <p class="accountingItemValue">
                            {{ thousandTrans(preData?.operatingIncome) }}
                          </p>
                        </div>
                        <div>
                          <p class="accountingItemTitle">
                            {{ language === 0 ? "累計" : "Grand total" }}
                          </p>
                          <p class="accountingItemValue">
                            {{
                              thousandTrans(
                                preData?.accumulationOperatingIncome
                              )
                            }}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div class="accountingItem">
                      <div class="box">
                        <div>
                          <p class="accountingItemTitle">
                            <template v-if="language === 0">
                              合併稅前淨利(千元)
                            </template>
                            <template v-else>
                              Income before income tax <br />
                              (In thousands of NTD)
                            </template>
                          </p>
                          <p class="accountingItemValue">
                            {{ thousandTrans(preData?.netProfitBeforeTax) }}
                          </p>
                        </div>
                        <div>
                          <p class="accountingItemTitle">
                            {{ language === 0 ? "累計" : "Grand total" }}
                          </p>
                          <p class="accountingItemValue">
                            {{
                              thousandTrans(
                                preData?.accumulationNetProfitBeforeTax
                              )
                            }}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div class="accountingItem">
                      <div class="box">
                        <div>
                          <p class="accountingItemTitle">
                            <template v-if="language === 0">
                              合併稅前每股盈餘(元)
                            </template>
                            <template v-else>
                              Earnings per share before income tax <br />
                              (In dollars of NTD)
                            </template>
                          </p>
                          <p class="accountingItemValue">
                            {{ preData?.epsBeforeTax }}
                          </p>
                        </div>
                        <div>
                          <p class="accountingItemTitle">
                            {{ language === 0 ? "累計" : "Grand total" }}
                          </p>
                          <p class="accountingItemValue">
                            {{ preData?.accumulationEPSBeforeTax }}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 13">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <div class="secDwBox">
              <ul class="secDwList">
                <li
                  class="investor"
                  v-if="
                    language === 0 && (preData?.place_CN || preData?.title_CN)
                  "
                >
                  <a
                    v-if="preData?.investorTitleLink"
                    :href="preData?.investorTitleLink"
                    :title="preData?.linkTitle_CN"
                    target="_blank"
                  >
                    {{
                      preData?.date
                        ? new Date(preData?.date).toLocaleDateString()
                        : ""
                    }}
                    <p>
                      {{
                        preData?.title_CN
                          ? preData?.title_CN
                          : preData?.place_CN
                      }}
                    </p>
                  </a>
                  <a
                    v-else-if="preData?.place_CN"
                    :href="`${mapLink}${preData?.place_CN}`"
                    :title="preData?.place_CN"
                    target="_blank"
                    class="map"
                  >
                    {{
                      preData?.date
                        ? new Date(preData?.date).toLocaleDateString()
                        : ""
                    }}
                    <p class="map">
                      {{ preData?.place_CN }}
                    </p>
                  </a>
                  <div v-else>
                    {{
                      preData?.date
                        ? new Date(preData?.date).toLocaleDateString()
                        : ""
                    }}
                    <p>
                      {{ preData?.title_CN }}
                    </p>
                  </div>
                </li>
                <li
                  class="investor"
                  v-if="
                    language === 1 && (preData?.place_ENG || preData?.title_ENG)
                  "
                >
                  <a
                    v-if="preData?.investorTitleLink"
                    :href="preData?.investorTitleLink"
                    :title="preData?.linkTitle_ENG"
                    target="_blank"
                  >
                    {{
                      preData?.date
                        ? new Date(preData?.date).toLocaleDateString()
                        : ""
                    }}
                    <p>
                      {{
                        preData?.title_ENG
                          ? preData?.title_ENG
                          : preData?.place_ENG
                      }}
                    </p>
                  </a>
                  <a
                    v-else-if="preData?.place_ENG"
                    :href="`${mapLink}${preData?.place_ENG}`"
                    :title="preData?.place_ENG"
                    target="_blank"
                  >
                    {{
                      preData?.date
                        ? new Date(preData?.date).toLocaleDateString()
                        : ""
                    }}
                    <p class="map">
                      {{ preData?.place_ENG }}
                    </p>
                  </a>
                  <div v-else>
                    {{
                      preData?.date
                        ? new Date(preData?.date).toLocaleDateString()
                        : ""
                    }}
                    <p>
                      {{ preData?.title_ENG }}
                    </p>
                  </div>
                </li>
                <li v-if="language === 0 && preData?.link_CN">
                  <a
                    :href="preData?.link_CN"
                    target="_blank"
                    :title="preData?.linkTitle_CN"
                    >{{ preData?.linkTitle_CN }}</a
                  >
                </li>
                <li v-if="language === 1 && preData?.link_ENG">
                  <a
                    :href="preData?.link_ENG"
                    target="_blank"
                    :title="preData?.linkTitle_ENG"
                    >{{ preData?.linkTitle_ENG }}</a
                  >
                </li>
                <template
                  v-for="(fileData, fileId) in preData?.mixFile"
                  :key="fileId"
                >
                  <li v-if="fileData.isMp3">
                    <a
                      v-if="fileData.filePath_CN && language === 0"
                      :href="
                        fileData.filePath_CN
                          ? fileData.filePath_CN
                          : 'javascript:;'
                      "
                      :title="fileData.titleCN"
                      target="_blank"
                      >{{ fileData.titleCN }}</a
                    >
                    <a
                      v-if="fileData.filePath_EN && language === 1"
                      :href="
                        fileData.filePath_EN
                          ? fileData.filePath_EN
                          : 'javascript:;'
                      "
                      :title="fileData.titleENG"
                      target="_blank"
                      >{{ fileData.titleENG }}</a
                    >
                  </li>
                </template>
                <template
                  v-for="(fileData, fileId) in preData?.mixFile"
                  :key="fileId"
                >
                  <li v-if="!fileData.isMp3">
                    <a
                      v-if="fileData.filePath_CN && language === 0"
                      href="javascript:;"
                      :title="fileData.titleCN"
                      @click="pdfUrlFormat(fileData, 0)"
                      >{{ fileData.titleCN }}</a
                    >
                    <a
                      v-if="fileData.filePath_EN && language === 1"
                      href="javascript:;"
                      :title="fileData.titleENG"
                      @click="pdfUrlFormat(fileData, 1)"
                      >{{ fileData.titleENG }}</a
                    >
                  </li>
                </template>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 14">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <Time :data="timeData" :language="language"></Time>
            <div class="dwBox mb0 g15">
              <div class="pgBox mDShow flexStyle">
                <table>
                  <tr>
                    <th width="73">{{ language === 0 ? "日期" : "Date" }}</th>
                    <td>
                      {{
                        preData?.startDate
                          ? new Date(preData?.startDate).toLocaleDateString()
                          : ""
                      }}
                      <template v-if="preData?.endDate">
                        ~
                        {{
                          preData?.endDate
                            ? new Date(preData?.endDate).toLocaleDateString()
                            : ""
                        }}
                      </template>
                    </td>
                  </tr>
                  <tr>
                    <th>{{ language === 0 ? "項目" : "Event" }}</th>
                    <td v-if="preData?.calendarType">
                      {{ preDataType[language === 0 ? "text_CN" : "text_ENG"] }}
                    </td>
                    <td v-else>
                      {{
                        language === 0 ? preData?.event_CN : preData?.event_ENG
                      }}
                    </td>
                  </tr>
                  <tr>
                    <th>{{ language === 0 ? "主辦單位" : "Host" }}</th>
                    <td>
                      {{
                        language === 0 ? preData?.host_CN : preData?.host_ENG
                      }}
                    </td>
                  </tr>
                  <tr>
                    <th>{{ language === 0 ? "地點" : "Place" }}</th>
                    <td>
                      <template v-if="preData?.place === 'online'">
                        <template v-if="preData?.link">
                          <a
                            :href="preData?.link"
                            target="_blank"
                            :title="
                              language === 0
                                ? '投資人活動-地點連結(另開視窗)'
                                : 'IR Calendar-English Version Place Link(Open Another Window)'
                            "
                          >
                            {{ language === 0 ? "線上" : "Online" }}
                          </a>
                        </template>
                        <template v-else>
                          {{ language === 0 ? "線上" : "Online" }}
                        </template>
                      </template>
                      <template v-else>
                        {{
                          language === 0
                            ? preData?.address_CN
                            : preData?.address_ENG
                        }}
                      </template>
                    </td>
                  </tr>
                </table>
              </div>
            </div>

            <div class="mDNone">
              <div class="fullTitle outType" v-if="preData?.startDate !== ''">
                {{
                  language === 0
                    ? `${new Date(preData?.startDate).getFullYear()}年`
                    : new Date(preData?.startDate).getFullYear()
                }}
              </div>

              <ul
                class="shimamonList"
                :class="{
                  interval: preData?.startDate && preData?.endDate,
                }"
              >
                <li
                  :class="{ interval: preData?.startDate && preData?.endDate }"
                >
                  <p class="date">{{ dateFactory(preData) }}</p>
                  <p class="title" v-if="preData?.calendarType">
                    {{ preDataType[language === 0 ? "text_CN" : "text_ENG"] }}
                  </p>
                  <p class="title" v-else>
                    {{
                      language === 0 ? preData?.event_CN : preData?.event_ENG
                    }}
                  </p>
                  <p
                    class="shimamon keep"
                    v-if="language === 0 ? preData?.host_CN : preData?.host_ENG"
                  >
                    <b>{{ language === 0 ? "主辦單位" : "Host" }}</b>
                    {{ language === 0 ? preData?.host_CN : preData?.host_ENG }}
                  </p>
                  <p
                    class="shimamon"
                    v-if="
                      preData?.place ||
                      (language === 0
                        ? preData?.address_CN
                        : preData?.address_ENG)
                    "
                  >
                    <b>{{ language === 0 ? "地點" : "Place" }}</b>
                    {{
                      language === 0
                        ? preData?.address_CN
                        : preData?.address_ENG
                    }}

                    <template v-if="preData?.place === 'online'">
                      <template v-if="preData?.link">
                        <a
                          class="link"
                          :href="preData?.link"
                          target="_blank"
                          :title="
                            language === 0
                              ? '投資人活動-地點連結(另開視窗)'
                              : 'IR Calendar-English Version Place Link(Open Another Window)'
                          "
                        >
                          {{ language === 0 ? "線上" : "Online" }}
                        </a>
                      </template>
                      <template v-else>
                        {{ language === 0 ? "線上" : "Online" }}
                      </template>
                    </template>
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 15">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <div class="secDwBox">
              <p class="secDwBoxTitle">
                {{
                  language === 0
                    ? preDataType?.textOne_CN
                    : preDataType?.textOne_ENG
                }}
              </p>
              <ul class="secDwList">
                <li class="oUnset">
                  <template v-if="preData?.link_CN || preData?.linkENG">
                    <a
                      v-if="preData?.link_CN && language === 0"
                      :href="
                        preData?.link_CN ? preData?.link_CN : 'javascript:;'
                      "
                      :title="preData?.title_CN"
                      :target="
                        preFileData?.CN?.file?.fileName.split('.doc')[1] === ''
                          ? '_parent'
                          : '_blank'
                      "
                      >{{ preData?.title_CN }}</a
                    >
                    <a
                      v-if="preData?.link_ENG && language === 1"
                      :href="
                        preData?.link_ENG ? preData?.link_ENG : 'javascript:;'
                      "
                      :title="preData?.title_ENG"
                      :target="
                        preFileData?.ENG?.file?.fileName.split('.doc')[1] === ''
                          ? '_parent'
                          : '_blank'
                      "
                      >{{ preData?.title_ENG }}
                    </a>
                  </template>
                  <template v-else>
                    <a
                      v-if="preFileData?.CN?.file?.filePath && language === 0"
                      href="javascript:;"
                      :title="preFileData?.CN?.file?.fileName"
                      @click="pdfUrlFormat(preFileData?.CN?.file)"
                      >{{ preData?.title_CN }}</a
                    >
                    <a
                      v-if="preFileData?.ENG?.file?.filePath && language === 1"
                      href="javascript:;"
                      :title="preFileData?.ENG?.file?.fileName"
                      @click="pdfUrlFormat(preFileData?.ENG?.file)"
                      >{{ preData?.title_ENG }}</a
                    >
                  </template>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 16">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <ul class="capsuleList mDNone">
              <li v-if="preFileData?.CN?.file?.filePath && language === 0">
                <a
                  class="capsuleItem"
                  href="javascript:;"
                  :title="preFileData?.CN?.file?.fileName + '(另開視窗)'"
                  @click="pdfUrlFormat(preFileData?.CN?.file)"
                >
                  <div class="info">
                    <p class="title hasSubTitle">{{ preData?.title_CN }}</p>
                    <p class="subTitle">
                      {{ preData?.subTitle_CN }}
                    </p>
                  </div>
                </a>
              </li>

              <li v-if="preFileData?.ENG?.file?.filePath && language === 1">
                <a
                  class="capsuleItem"
                  href="javascript:;"
                  :title="
                    preFileData?.ENG?.file?.fileName + '(Open Another Window)'
                  "
                  @click="pdfUrlFormat(preFileData?.ENG?.file)"
                >
                  <div class="info">
                    <p class="title hasSubTitle">{{ preData?.title_ENG }}</p>
                    <p class="subTitle">{{ preData?.subTitle_ENG }}</p>
                  </div>
                </a>
              </li>
            </ul>

            <div class="rwdCapsuleBox mDShow">
              <ul class="rwdCapsuleList">
                <li v-if="preFileData?.CN?.file?.filePath && language === 0">
                  <p class="outTitle">{{ preData?.title_CN }}</p>
                  <a
                    class="capsuleItem"
                    href="javascript:;"
                    :title="preFileData?.CN?.file?.fileName + '(另開視窗)'"
                    @click="pdfUrlFormat(preFileData?.CN?.file)"
                  >
                    {{ preData?.subTitle_CN }}
                  </a>
                </li>

                <li v-if="preFileData?.ENG?.file?.filePath && language === 1">
                  <p class="outTitle">{{ preData?.title_ENG }}</p>
                  <a
                    class="capsuleItem"
                    href="javascript:;"
                    :title="
                      preFileData?.ENG?.file?.fileName + '(Open Another Window)'
                    "
                    @click="pdfUrlFormat(preFileData?.ENG?.file)"
                  >
                    {{ preData?.subTitle_ENG }}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 17">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <ul class="accountingList">
              <li class="shortPadding">
                <p class="accountingMainTitle">
                  {{ preData?.year ?? "-" }} {{ language === 0 ? "年" : "" }}
                </p>
                <ul class="shortLine">
                  <li :class="{ EN: language === 1 }">
                    <div class="accountingItem">
                      <p class="accountingItemMainTitle">
                        <b>{{
                          language === 0 ? "現金股利" : "Cash Dividends"
                        }}</b>
                      </p>
                      <div class="box">
                        <div>
                          <p class="accountingItemTitle">
                            {{ language === 0 ? "除息日" : "Ex Date" }}
                          </p>
                          <p class="accountingItemValue">
                            {{
                              preData?.exDividendDate
                                ? new Date(
                                    preData?.exDividendDate
                                  ).toLocaleDateString()
                                : "-"
                            }}
                          </p>
                        </div>
                        <div>
                          <p class="accountingItemTitle">
                            {{ language === 0 ? "每股新臺幣" : "NT$/Share" }}
                          </p>
                          <p class="accountingItemValue">
                            {{
                              preData?.cashDividend
                                ? decimalPoint(preData?.cashDividend)
                                : "-"
                            }}
                          </p>
                        </div>
                        <div>
                          <p class="accountingItemTitle">
                            {{ language === 0 ? "發放日" : "Payment Date" }}
                          </p>
                          <p class="accountingItemValue">
                            {{
                              preData?.releaseDate
                                ? new Date(
                                    preData?.releaseDate
                                  ).toLocaleDateString()
                                : "-"
                            }}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div class="accountingItem">
                      <p class="accountingItemMainTitle">
                        <b>{{
                          language === 0 ? "股票股利" : "Stock Dividends"
                        }}</b>
                      </p>
                      <div class="box">
                        <div>
                          <p class="accountingItemTitle">
                            {{ language === 0 ? "除權日" : "Ex Date" }}
                          </p>
                          <p class="accountingItemValue">
                            {{
                              preData?.exRightDate
                                ? new Date(
                                    preData?.exRightDate
                                  ).toLocaleDateString()
                                : "-"
                            }}
                          </p>
                        </div>
                        <div>
                          <p class="accountingItemTitle">
                            {{ language === 0 ? "每股新臺幣" : "NT$/Share" }}
                          </p>
                          <p class="accountingItemValue">
                            {{
                              preData?.stockDividend
                                ? decimalPoint(preData?.stockDividend)
                                : "-"
                            }}
                          </p>
                        </div>
                        <div>
                          <p class="accountingItemTitle">
                            {{ language === 0 ? "上市日" : "Payment Date" }}
                          </p>
                          <p class="accountingItemValue">
                            {{
                              preData?.listingDate
                                ? new Date(
                                    preData?.listingDate
                                  ).toLocaleDateString()
                                : "-"
                            }}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 18">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <ul class="classificationList">
              <li>
                <p class="classificationTitleBox">
                  <SvgImg name="report" />{{
                    language === 0
                      ? preDataType?.text_CN
                      : preDataType?.text_ENG
                  }}
                </p>
                <ul class="mediaList">
                  <li>
                    <a
                      :href="preData?.link ?? 'javascript:;'"
                      target="_blank"
                      :title="
                        language === 0 ? preData?.title_CN : preData?.title_ENG
                      "
                    >
                      <div class="imgBox">
                        <img
                          :src="urlTrans(preData?.link)"
                          :alt="
                            language === 0
                              ? preData?.title_CN
                              : preData?.title_ENG
                          "
                        />
                      </div>
                      <div class="mediaInfo">
                        <b>{{
                          preData?.date
                            ? dateFormatWithZero(new Date(preData?.date))
                            : "99/99"
                        }}</b>
                        <p>
                          {{
                            language === 0
                              ? preData?.title_CN
                              : preData?.title_ENG
                          }}
                        </p>
                      </div>
                    </a>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 19">
      <div class="inMainCss" :class="language === 0 ? 'CN' : 'EN'">
        <div class="boxContent inBox">
          <div class="editArea">
            <ul class="capsuleList">
              <li
                @click="photoEvent(preFileData)"
                @mouseenter="photoEvent(preFileData, 'enter')"
                @mouseleave="photoEvent(preFileData, 'leave')"
              >
                <div
                  class="capsuleItem noBtn CSR"
                  :class="{ hasPhoto: preFileData?.img?.filePath }"
                >
                  <div class="info hasBox">
                    <div class="box">
                      <p class="CSR_date">
                        <template v-if="preData?.month">
                          {{ preData?.year }}/{{
                            preData?.month < 10
                              ? `0${preData?.month}`
                              : preData?.month
                          }}
                        </template>
                        <template v-else>
                          {{ preData?.year }}
                        </template>
                      </p>
                      <p
                        class="category"
                        :style="{ color: preDataType?.colorCode }"
                      >
                        {{
                          language === 0
                            ? preDataType?.parameterName_CN
                            : preDataType?.parameterName_ENG
                        }}
                      </p>
                    </div>
                    <p class="title break">
                      {{
                        language === 0 ? preData?.title_CN : preData?.title_ENG
                      }}
                    </p>
                  </div>
                  <div
                    class="photoBox"
                    v-if="preFileData?.img?.filePath"
                    :class="{ focus: imgFocus === 0 }"
                  >
                    <div class="imgBox">
                      <img
                        :src="
                          preFileData?.img?.fileBase64String
                            ? preFileData?.img?.fileBase64String
                            : preFileData?.img?.filePath
                        "
                        :alt="preFileData?.img?.fileName"
                      />
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </template>
    <template v-if="preType === 20">
      <div>
        <div class="boxContent inBox">
          <div class="guideline" :class="language === 0 ? 'CN' : 'ENG'"></div>
        </div>
      </div>
    </template>
    <template v-if="preType === 21">
      <div>
        <div class="boxContent inBox">
          <div class="guideline" :class="language === 0 ? 'CN' : 'ENG'">
            <div class="box">
              <p class="guildTitle A">
                {{ language === 0 ? "股東結構" : "Structure of Shareholders" }}
              </p>
              <div class="halfBox">
                <figure class="guildTable B_Alter keepAll">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col" class="tc">
                          {{
                            language === 0
                              ? "股東結構"
                              : "Structure of Shareholders"
                          }}
                        </th>
                        <th scope="col" class="tc">
                          {{ language === 0 ? "人數" : "Number of Holders" }}
                        </th>
                        <th scope="col" class="tc">
                          {{
                            language === 0
                              ? "持有股數"
                              : "Shareholding (Shares)"
                          }}
                        </th>
                        <th scope="col" class="tc">
                          {{
                            language === 0
                              ? "持股比例(%)"
                              : "Shareholding Ratio (%)"
                          }}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="(
                          item, id
                        ) in preData?.shareholderStructureContents"
                        :key="id"
                      >
                        <td
                          :data-title="
                            language === 0
                              ? '股東結構'
                              : 'Structure of Shareholders'
                          "
                        >
                          <div class="tableContent">
                            {{
                              language === 0
                                ? item.shareholderStructureName_CN
                                : item.shareholderStructureName_ENG
                            }}
                          </div>
                        </td>
                        <td
                          class="tr keep rwdClear"
                          :data-title="
                            language === 0 ? '人數' : 'Number of Holders'
                          "
                        >
                          <div class="tableContent">
                            {{ thousandTrans(item.holders) }}
                          </div>
                        </td>
                        <td
                          class="tr keep rwdClear"
                          :data-title="
                            language === 0
                              ? '持有股數'
                              : 'Shareholding (Shares)'
                          "
                        >
                          <div class="tableContent">
                            {{ thousandTrans(item.shareholding) }}
                          </div>
                        </td>
                        <td
                          class="tr keep rwdClear"
                          :data-title="
                            language === 0
                              ? '持股比例(%)'
                              : 'Shareholding Ratio (%)'
                          "
                        >
                          <div class="tableContent">
                            {{ item.shareholdingRate }}
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </figure>
                <canvas
                  id="chart"
                  class="chart"
                  :class="language === 0 ? 'CN' : 'ENG'"
                ></canvas>
              </div>
              <p class="tFooterRemind">
                {{
                  language === 0
                    ? `基準日 : ${
                        preData?.structureStandardDate
                          ? new Date(
                              preData?.structureStandardDate
                            ).toLocaleDateString()
                          : ""
                      }`
                    : `Base Date : ${
                        preData?.structureStandardDate
                          ? dateFormat(new Date(preData?.structureStandardDate))
                          : ""
                      }`
                }}
              </p>
              <p class="pageLine mb0 pt15"></p>
            </div>

            <div class="box">
              <p class="guildTitle A">
                {{ language === 0 ? "主要股東名單" : "Major Shareholders" }}
              </p>
              <figure class="guildTable A smallPadding">
                <table>
                  <thead>
                    <tr>
                      <th scope="col" class="tc">
                        {{ language === 0 ? "股東姓名" : "Shareholders" }}
                      </th>
                      <th scope="col" class="tc">
                        {{
                          language === 0 ? "持有股數" : "Shareholding (shares)"
                        }}
                      </th>
                      <th scope="col" class="tc">
                        {{
                          language === 0
                            ? "持股比例(%)"
                            : "Shareholding Ratio (%)"
                        }}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="(item, id) in preData?.majorShareholders"
                      :key="id"
                    >
                      <td>
                        {{
                          language === 0
                            ? item.majorShareholderName_CN
                            : item.majorShareholderName_ENG
                        }}
                      </td>
                      <td
                        class="tr keep"
                        :data-title="
                          language === 0 ? '持有股數' : 'Shareholding (shares)'
                        "
                      >
                        {{ thousandTrans(item.shareholding) }}
                      </td>
                      <td
                        class="tr keep"
                        :data-title="
                          language === 0
                            ? '持股比例(%)'
                            : 'Shareholding Ratio (%)'
                        "
                      >
                        {{ item.shareholdingRate }}
                      </td>
                    </tr>
                    <tr
                      v-if="
                        language === 0
                          ? preData?.majorShareholderRemark
                          : preData?.majorShareholderRemark_ENG
                      "
                    >
                      <td colspan="3">
                        {{
                          language === 0
                            ? preData?.majorShareholderRemark
                            : preData?.majorShareholderRemark_ENG
                        }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </figure>
              <p class="tFooterRemind">
                {{
                  language === 0
                    ? `基準日 : ${
                        preData?.majorStandardDate
                          ? new Date(
                              preData?.majorStandardDate
                            ).toLocaleDateString()
                          : ""
                      }`
                    : `Base Date : ${
                        preData?.majorStandardDate
                          ? dateFormat(new Date(preData?.majorStandardDate))
                          : ""
                      }`
                }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </template>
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
