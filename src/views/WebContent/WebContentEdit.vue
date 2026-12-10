<script setup>
import {
  ref,
  computed,
  onMounted,
  onUnmounted,
  watchEffect,
  shallowRef,
  nextTick,
} from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { useObjectUrl } from "@vueuse/core";

import { useWebContent } from "@/stores/WebContent";
import { useCommonData } from "@/stores/common";
import { useGeneralStore } from "@/stores/General.js";
import { useReviewData } from "@/stores/Review";
import { usePreview } from "@/stores/Preview";
import { useFileStore } from "@/stores/File";
import { useReVersionStore } from "@/stores/ReVersion";

import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import { Base64, styleTrans, dateChange } from "@/assets/Javascript/index.js";
import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";
import CKEditor from "@/components/editor/CKEditor.vue";
import CKEditor_Lite from "@/components/editor/CKEditor_Lite.vue";
import CalloutReviewEdit from "@/components/callout/CalloutReviewEdit.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import Icons from "@/components/icons/Icons.vue";
import FileUploadBox from "@/components/upload/FileUploadBox.vue";

import ModelTitle from "@/components/WebContent/ModelTitle.vue";
import ModelContent from "@/components/WebContent/ModelContent.vue";
import ModelLink from "@/components/WebContent/ModelLink.vue";
import ModelImg from "@/components/WebContent/ModelImg.vue";
import ModelFile from "@/components/WebContent/ModelFile.vue";
import ModelImgWord from "@/components/WebContent/ModelImgWord.vue";
import ModelCollapse from "@/components/WebContent/ModelCollapse.vue";
import ModelTable from "@/components/WebContent/ModelTable.vue";
import ModelBullet from "@/components/WebContent/ModelBullet.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
// import { Draggable } from "@he-tree/vue";
// // import "@he-tree/vue/style/default.css";

import DD from "vuedraggable";

const route = useRoute();
const router = useRouter();

const store_common = useCommonData();
const {
  dropdown_unitContentType,
  dropdown_programModel,
  dropdown_unit,
  dropdown_contentModel,
} = storeToRefs(store_common);
const {
  getDropdownUnitContentType: getUnitContentType,
  getDropdownUnit,
  getDropdownProgramModel: getProgramModel,
  getContentModel,
} = store_common;

// -------
const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, onInvalidSubmit, edit_actionBtnName } = store_general;

const store_file = useFileStore();
const {
  img_sizeLimit,
  img_supported,
  img_typeErrMsg,
  img_sizeErrMsg,
  img_typeMsg,
  file_sizeLimit,
  file_supported,
  file_typeErrMsg,
  file_sizeErrMsg,
  file_typeMsg,
  intPrimaryKey,
  postFileUpload,
  postFileDelete,
  Fn_upload,
  Fn_delete,
} = store_file;

const store_content = useWebContent();
const { param_get, param_put, data_get } = storeToRefs(store_content);
const {
  getUnitContent,
  getWebContent,
  putUnitContent,
  intParamGet,
  // static dropdown
  dropdown_m_bullet,
  dropdown_m_content,
  dropdown_m_file,
  dropdown_m_link,
  dropdown_m_table,
  dropdown_m_title,
  intParamPut,
} = store_content;

const currentUnitId = Number(route.params.id);
const currentBackStageId = Number(route.params.backendId);

const show_previewLightbox = ref(false);
onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  // param_get.value.unitBackStageId = currentBackStageId;
  // param_get.value.isList = false;
  if (sessionStorage.getItem("fromReviewSet"))
    show_previewLightbox.value = true;
  await Promise.all([
    // getUnitContent(),
    getWebContent(currentBackStageId),

    // dropdown -------
    getUnitContentType(),
    getDropdownUnit(),
    getProgramModel(),
    getContentModel(),
  ]);

  dataTrans();
  dropdownInitial();

  styleTrans(param_put.value);
  // console.log("get", data_get.value);
  document.querySelector("body").classList.remove("play", "load");
});

const file_box = ref({
  unitAnnexFile_CN: {
    lang: "CN",
    fileName: "",
    filePath: "",
    fileBase64String: "",
    imageReplaceText: "",
    primaryKey: currentBackStageId,
    pathNumber: 81,
    tableName: "UnitsBackStage",
    uploadType: "ChineseAnnex",
    isSingle: true,
  },
  unitAnnexFile_ENG: {
    lang: "ENG",
    fileName: "",
    filePath: "",
    fileBase64String: "",
    imageReplaceText: "",
    primaryKey: currentBackStageId,
    pathNumber: 82,
    tableName: "UnitsBackStage",
    uploadType: "EnglishAnnex",
    isSingle: true,
  },
});

function dataTrans() {
  if (!data_get.value?.info) return;

  // param_put.value = JSON.parse(JSON.stringify(data_get.value.info));
  // if (!param_put.value.programModelId) param_put.value.programModelId = 1;
  // if (!param_put.value.contentModel) param_put.value.contentModel = "01";

  Object.keys(data_get.value.info).forEach((item) => {
    // 下面modifyDate & modifyUser欄位API預設會帶null

    if (
      (data_get.value.info[item] === null &&
        item !== "modifyDate" &&
        item !== "modifyUser") ||
      item === "submitReviewRemark"
    ) {
      return;
    }
    param_put.value[item] = data_get.value.info[item];
  });

  if (
    param_put.value.temporarySaveSubmitReviewRemark !==
    param_put.value.submitReviewRemark &&
    data_get.value.info.isTemporarySave
  ) {
    param_put.value.submitReviewRemark =
      param_put.value.temporarySaveSubmitReviewRemark;
  }

  if (!param_put.value.seO_Keywords)
    param_put.value.seO_Keywords = ["", "", "", "", ""];

  // -------
  if (data_get.value.info?.unitContentModels?.length) {
    // unit content model blocks trans ↓↓↓ -------
    // 將圖文模組轉換成我所需要的內容格式 -------

    data_get.value.info.unitContentModels.forEach((blockData) => {
      const pageIndex = blockData.sort;

      if (!data_pageList.value[pageIndex - 1]) {
        data_pageList.value[pageIndex - 1] = {
          ...structuredClone(data_page),
          sort: pageIndex,
        };
      }
      blockTrans(blockData, pageIndex);
      // data_pageList.value[pageIndex - 1][blockData.lang] = {
      //   ...blockData,
      //   blockList: [],
      // };
    });
  }

  if (!data_pageList.value?.length) addPageTab();

  // -------
  fileTrans();
}

const modelTypeList = [
  { listName: "modelBullets", modelName: "bullet" },
  { listName: "modelCollapses", modelName: "collapse" },
  { listName: "modelContents", modelName: "content" },
  { listName: "modelFiles", modelName: "file" },
  { listName: "modelImgs", modelName: "img" },
  { listName: "modelImgWords", modelName: "imgWord" },
  { listName: "modelLinks", modelName: "link" },
  { listName: "modelTables", modelName: "table" },
  { listName: "modelTitles", modelName: "title" },
];

function blockTrans(blockData, pageIndex) {
  const dataStore = data_pageList.value[pageIndex - 1][blockData.lang];
  dataStore.tabPageName = blockData.tabPageName;
  dataStore.blockList = [];
  modelTrans(blockData, dataStore.blockList);
}

function modelTrans(dataSrc, dataStore) {
  modelTypeList.forEach((item) => {
    dataSrc[item.listName].forEach((block) => {
      block.model = item.modelName;
      dataStore[block.sort - 1] = block;
      if (reviewState) block.showDropdown = true;
      else block.showDropdown = false;
    });
  });
}

// copy get data to file_box ← real put data store ---
function fileTrans() {
  // file pre trans -------
  if (data_get.value.info.unitAnnexFile_CN.fileName) {
    file_box.value.unitAnnexFile_CN = Object.assign(
      file_box.value.unitAnnexFile_CN,
      data_get.value.info.unitAnnexFile_CN
    );

    file_box.value.unitAnnexFile_CN.fileType =
      file_box.value.unitAnnexFile_CN.fileName.split(".").at(-1);
  }

  if (data_get.value.info.unitAnnexFile_ENG.fileName) {
    file_box.value.unitAnnexFile_ENG = Object.assign(
      file_box.value.unitAnnexFile_ENG,
      data_get.value.info.unitAnnexFile_ENG
    );
    file_box.value.unitAnnexFile_ENG.fileType =
      file_box.value.unitAnnexFile_ENG.fileName.split(".").at(-1);
  }

  delete param_put.value.unitAnnexFile_CN;
  delete param_put.value.unitAnnexFile_ENG;
}

onUnmounted(async () => {
  intParamGet();
  intParamPut();
  intParamPostReview();
  intPrimaryKey();
  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
  intURL();

  if (localStorage.getItem("previewDataId")) {
    document.querySelector("body").classList.add("play", "save");
    const id = JSON.parse(localStorage.getItem("previewDataId"));
    await deleteTemporaryTtorage(id);
    localStorage.removeItem("previewDataId")
    document.querySelector("body").classList.remove("play", "save");
  }
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "WebContent");
});

const lvDropdown = ref([]);
const currentLv = ref(0);

function dropdownInitial() {
  if (!dropdown_unit.value?.infos) return;

  const unitParentId = param_put.value.unitParentId;
  const unitId = param_put.value.unitId;
  currentLv.value = unitParentId;
  dropdownSort(unitParentId, unitId);
}

// Recursion
function dropdownSort(parentId, unitId) {
  const lvZ = dropdown_unit.value.infos.filter(
    (item) => item.parentId === parentId && item.value !== currentUnitId
  );

  lvDropdown.value.unshift({
    data: lvZ,
    current: unitId === currentUnitId ? 0 : unitId,
  });

  const lvY = dropdown_unit.value.infos.find((item) => item.value === parentId);
  if (!lvY) return;
  dropdownSort(lvY.parentId, lvY.value);
}
const lvChange = async (unitId, index) => {
  const selectedId = Number(unitId);
  lvDropdown.value.splice(index + 1);
  if (!selectedId) {
    index === 0
      ? (currentLv.value = 0)
      : (currentLv.value = lvDropdown.value[index - 1].current);
  } else {
    currentLv.value = selectedId;

    // add child dropdown
    const child = dropdown_unit.value.infos.filter(
      (item) => item.parentId === selectedId
    );
    if (!!child?.length) lvDropdown.value.push({ data: child, current: 0 });
  }
};

// rich text editor --------
// const tab_ckeditor = ref("TChinese");
const CKE_empty = ref(false);
const put_errorMessage = ref("");

// 圖文排版 -------
// const typeSetting = ref("A");
// const tabIT = ref("中文");
const CKE_TC_update = (newValue) => {
  if (typeof newValue !== "string") return;
  param_put.value.unitContent_CN = newValue;
  if (newValue) CKE_empty.value = false;
};

const editorTrans = (dataSrc, dataStore, target) => {
  if (typeof dataSrc !== "string") return;
  dataStore[target] = dataSrc;
};

// vee validate --------
const schema = computed(() => {
  if (reviewState.value) {
    return Yup.object().shape({
      reviewResult: Yup.string().required("請選擇審核結果"),
    });
  } else {
    return Yup.object().shape({
      unitAnnexFile_CN: Yup.mixed()
        .test("fileType", file_typeErrMsg, (value) => {
          if (value)
            return file_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("fileSize", file_sizeErrMsg, (value) => {
          if (value) return value.size <= file_sizeLimit;
          else return true;
        }),
      unitAnnexFile_ENG: Yup.mixed()
        .test("fileType", file_typeErrMsg, (value) => {
          if (value)
            return file_supported.includes(value.name.split(".").at(-1));
          else return true;
        })
        .test("fileSize", file_sizeErrMsg, (value) => {
          if (value) return value.size <= file_sizeLimit;
          else return true;
        }),
    });
  }
});

// create object url trick -------
const event_CN = shallowRef(null);
const event_ENG = shallowRef(null);
const url_CN = useObjectUrl(event_CN);
const url_ENG = useObjectUrl(event_ENG);
const intURL = () => {
  event_CN.value = null;
  event_ENG.value = null;
};
// file upload -------
const fileUpload = async (event, lang) => {
  const file = event?.target?.files?.[0];

  if (file?.size > file_sizeLimit) return;

  if (!file_supported.includes(file?.name.split(".").at(-1)))
    return fileDelete(lang);

  if (file) {
    if (lang === "CN") {
      event_CN.value = file;
      file_box.value[`unitAnnexFile_${lang}`].filePath = url_CN;
    } else {
      event_ENG.value = file;
      file_box.value[`unitAnnexFile_${lang}`].filePath = url_ENG;
    }

    file_box.value[`unitAnnexFile_${lang}`].fileName = file.name;
    file_box.value[`unitAnnexFile_${lang}`].fileId = 0;
    file_box.value[`unitAnnexFile_${lang}`].fileType = file.name
      .split(".")
      .at(-1);
    file_box.value[`unitAnnexFile_${lang}`].fileBase64String = await Base64(
      event.target.files[0]
    );
  } else fileDelete(lang);

  event.target.value = null;
};

const fileDelete = (lang) => {
  switch (lang) {
    case "CN":
      file_box.value.unitAnnexFile_CN = {
        lang: "CN",
        fileId: 0,
        fileName: "",
        fileBase64String: "",
        imageReplaceText: "",
        primaryKey: currentBackStageId,
        pathNumber: 81,
        tableName: "UnitsBackStage",
        uploadType: "ChineseAnnex",
        isSingle: true,
      };
      return;
    case "ENG":
      file_box.value.unitAnnexFile_ENG = {
        lang: "ENG",
        fileId: 0,
        fileName: "",
        fileBase64String: "",
        imageReplaceText: "",
        primaryKey: currentBackStageId,
        pathNumber: 82,
        tableName: "UnitsBackStage",
        uploadType: "EnglishAnnex",
        isSingle: true,
      };
      return;
    default:
      return;
  }
};

const fileDownload = (path) => {
  const redirectWindow = window.open(path, "_blank");
  redirectWindow.location;
};

// submit -------
const param_deleteFile_CN = ref({
  fileId: [],
  primaryKey: currentBackStageId,
  pathNumber: 81,
  tableName: "UnitsBackStage",
  uploadType: "ChineseAnnex",
});
const param_deleteFile_ENG = ref({
  fileId: [],
  primaryKey: currentBackStageId,
  pathNumber: 82,
  tableName: "UnitsBackStage",
  uploadType: "EnglishAnnex",
});

// 編輯器 -------
const pageTab_ckeditor = ref("TChinese");

// 圖文模組 -------
const block_sidebar = ref([
  {
    id: 1,
    name: "標題模組",
    data_standard: "title",
  },
  {
    id: 2,
    name: "內文模組",
    data_standard: "content",
  },
  {
    id: 3,
    name: "連結Link",
    data_standard: "link",
  },
  {
    id: 4,
    name: "圖片Img",
    data_standard: "img",
  },
  {
    id: 5,
    name: "圖文模組",
    data_standard: "imgWord",
  },
  {
    id: 6,
    name: "圖文收合",
    data_standard: "collapse",
  },
  {
    id: 7,
    name: "清單模組",
    data_standard: "bullet",
  },
  {
    id: 8,
    name: "文件下載",
    data_standard: "file",
  },
  {
    id: 9,
    name: "表格模組",
    data_standard: "table",
  },
]);

const showed_page = ref(1);
const data_pageList = ref([]);
const data_page = {
  CN: {
    lang: "CN",
    tabPageName: "",
    blockList: [],
  },

  ENG: {
    lang: "ENG",
    tabPageName: "",
    blockList: [],
  },
  sort: null,
  show_lang: "CN",
};

const addPageTab = () => {
  const list_length = data_pageList.value.length;
  data_pageList.value.push({
    ...structuredClone(data_page),
    sort: list_length + 1,
  });
  data_pageList.value[list_length].CN["sort"] = list_length + 1;
  data_pageList.value[list_length].ENG["sort"] = list_length + 1;
};

const deletePageTab = (sort) => {
  if (data_pageList.value.length === sort) {
    showed_page.value -= 1;
  }

  data_pageList.value.splice(sort - 1, 1);
  data_pageList.value.forEach((page, page_index) => {
    page.sort = page_index + 1;
    page.CN.sort = page_index + 1;
    page.ENG.sort = page_index + 1;
  });
};

// sample 圖片顯示，固定圖片-------
const show_sampleLightbox = ref(false);
const show_sampleImgId = ref(null);
const show_sampleTitle = ref("");
const showSampleLightbox = (ID, title) => {
  show_sampleImgId.value = ID;
  show_sampleLightbox.value = true;
  show_sampleTitle.value = title;
};

// data standard -------
const data_standard = {
  title: {
    model: "title",

    title: "",
    titleType: "1",

    afterSpace: false,
    sort: null,
  },
  content: {
    model: "content",

    content: "",
    contentType: "1",

    afterSpace: false,
    sort: null,
  },
  link: {
    model: "link",

    linkType: "1",
    link: "",
    linkName: "",

    afterSpace: false,
    sort: null,
  },
  img: {
    model: "img",

    fileBase64String: "",
    fileName: "",
    fileReplaceText: "",
    imgAlign: "left",
    imgWidth: null,

    afterSpace: false,
    sort: 4,

    filePath: "",
    errMsg: "",
  },
  imgWord: {
    model: "imgWord",

    fileBase64String: "",
    fileName: "",
    fileReplaceText: "",
    imgAlignLeft: true,
    filePath: "",
    errMsg: "",

    title: "",
    titleType: "1",

    content: "",

    afterSpace: false,
    sort: null,
  },
  collapse: {
    model: "collapse",

    modelCollapseSections: [
      {
        title: "",
        subtitle: "",
        remark: "",
        contentTitle: "",

        fileBase64String: "",
        fileReplaceText: "",
        fileName: "",

        modelCollapseSubContents: [
          {
            subTitle: "",
            content: "",
            sort: 1,
          },
        ],

        sort: null,
      },
    ],

    afterSpace: false,
    sort: null,
  },
  file: {
    model: "file",

    fileType: "1",
    modelFileLists: [
      {
        fileBase64String: "",
        fileReplaceText: "",
        fileName: "",
        sort: 1,

        errMsg: "",
      },
    ],

    afterSpace: false,
    sort: 7,
  },
  table: {
    model: "table",

    tableType: "1",
    editorContent: "",
    thWidthMob1: null,
    thWidthMob2: null,

    modelTableHeads: [
      {
        thId: 1,
        thTitle: "",
        thWidth: "",
        align: "left",
        verticalAlign: "",
        thWidthMobile: "",
        sort: 1,
      },
      {
        thId: 2,
        thTitle: "",
        thWidth: "",
        align: "left",
        verticalAlign: "",
        thWidthMobile: "",
        sort: 2,
      },
    ],

    modelTableTrs: [
      {
        trId: 1,
        groupTrId: 1,
        modelTableTds: [
          { trId: 1, thId: 1, tdValue: "", sort: 1 },
          { trId: 1, thId: 2, tdValue: "", sort: 2 },
        ],
        sort: 1,
      },
    ],

    afterSpace: false,
    sort: null,
  },
  bullet: {
    model: "bullet",

    bulletType: "1",
    bulletBorderType: "1",
    bulletList: [{ bulletGroupId: 1, modelList: [] }],
    modelBulletContents: [],
    modelBulletLinks: [],
    modelBulletImgs: [],
    modelBulletFiles: [],
    modelBulletTables: [],

    afterSpace: false,
    sort: null,
  },
};

const data_standard_height = {
  title: 200,
  content: 250,
  link: 320,
  img: 230,
  file: 300,

  // imgWord: 660,
  // collapse: 1090,
  // table: 800,
  // bullet: 810,
  imgWord: 0,
  collapse: 0,
  table: 0,
  bullet: 0,
};

const blockBoxRef = ref(null);
const sidebarAddModel = (model_name, dataSrc, page) => {
  const target = structuredClone(data_standard[model_name]);

  page.blockList.push({
    ...target,
    sort: dataSrc[dataSrc.show_lang].blockList.length + 1,
  });

  // -------
  let height = 0;
  const lastModelName = page.blockList.at(-1).model;
  const blockTop = blockBoxRef.value[0].offsetTop;
  const blockHeight = blockBoxRef.value[0].offsetHeight;

  let adjustHeight = 0;
  if (blockHeight > 700) {
    switch (lastModelName) {
      case "title":
      case "content":
      case "link":
      case "img":
      case "file":
        adjustHeight = -300;
        break;

      default:
        adjustHeight = 0;
        break;
    }

    const height =
      blockTop +
      blockHeight -
      data_standard_height[lastModelName] +
      adjustHeight;

    window.scrollTo({
      top: height,
      behavior: "smooth",
    });
  }
  // -------
};

// img upload -------
const imgUpload = async (event, dataStore) => {
  const file = event?.target?.files?.[0];

  if (!file?.name) return imgDelete(dataStore);
  if (file?.size > img_sizeLimit) {
    dataStore.errMsg = img_sizeErrMsg;
    return;
  }

  if (!img_supported.includes(file?.name.split(".").at(-1))) {
    dataStore.errMsg = img_typeErrMsg;
    return;
  }

  const previewUrl = await Base64(file);
  imgDelete(dataStore); // will check id in fileDelete
  dataStore.fileId = 0;
  dataStore.fileName = file.name;
  dataStore.filePath = previewUrl;
  // dataStore.fileBase64String = await Base64(event.target.files[0]);
  dataStore.fileBase64String = await Base64(file);
  // dataStore.imgChange = true;
  dataStore.errMsg = "";
};

const imgDelete = (dataStore) => {
  dataStore.fileId = 0;
  dataStore.fileName = "";
  dataStore.filePath = "";
  dataStore.fileBase64String = "";
  dataStore.errMsg = "";
};

// temporary save -------
const showLightBoxOverWrite = ref(false);
// showLightBoxOverWrite.value = true;
const temporarySave = async () => {
  try {
    document.querySelector("body").classList.add("play", "save");

    pageTabCheck();
    if (pageTabNull.value) {
      document.querySelector("body").classList.remove("play", "save");
      return;
    }

    pageTabSubmit();
    formatBulletType()
    const { data } = await putUnitContent();

    if (data.status) {
      await Promise.all([
        fileSubmit("CN", param_deleteFile_CN.value),
        fileSubmit("ENG", param_deleteFile_ENG.value),
      ]);
    } else if (!data.status && data.remark === "Revise") {
      showLightBoxOverWrite.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    } else {
      put_errorMessage.value = data.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    }

    previousPage
      ? router.push({ name: "ReviewSet" })
      : router.push({ name: "WebContentList" });

    document.querySelector("body").classList.remove("play", "save");
  } catch (error) { }
};

const overwriteSubmit = async () => {
  try {
    param_put.value.isConfirmToModify = true;
    temporarySave();
  } catch (error) { }
};

const formatBulletType = () => {
  // 第一層清單模組特殊處理，把兩個API欄位合併再一起
  if (param_put.value.unitContentModels.length) {
    param_put.value.unitContentModels.forEach((item) => {
      item.modelBullets.forEach((bulletsItem) => {
        bulletsItem.bulletType = `${bulletsItem.bulletBorderType},${bulletsItem.bulletType}`;
      });
    });
  }
};

// submit -------
const formSubmit = async (value) => {
  document.querySelector("body").classList.add("play", "save");
  // console.log("submit", param_put.value);

  if (reviewState.value) {
    formatBulletType();
    await postReviewUnitContent();
  } else {
    pageTabCheck();
    if (pageTabNull.value) {
      document.querySelector("body").classList.remove("play", "save");
      return;
    }

    pageTabSubmit();
    param_put.value.isSubmitReview = true;
    formatBulletType();
    const { data } = await putUnitContent();

    if (data.status) {
      await Promise.all([
        fileSubmit("CN", param_deleteFile_CN.value),
        fileSubmit("ENG", param_deleteFile_ENG.value),
      ]);
    } else {
      put_errorMessage.value = data.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    }
  }

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "WebContentList" });

  document.querySelector("body").classList.remove("play", "save");
};

// 圖文模組排 before submit -------
const page_standard = {
  lang: "",
  tabPageName: "",
  sort: 0, // 當作頁籤的ID，順便排序

  modelTitles: [],
  modelContents: [],
  modelLinks: [],
  modelImgs: [],
  modelImgWords: [],
  modelCollapses: [],
  modelFiles: [],
  modelTables: [],
  modelBullets: [],
};

const pageTabNull = ref(false);
async function pageTabCheck() {
  if (!param_put.value.isTabPage) return true;

  let pageIndex = 0;
  while (pageIndex < data_pageList.value?.length) {
    const tab = data_pageList.value[pageIndex];

    if (!tab.CN.tabPageName) {
      showed_page.value = pageIndex + 1;
      tab.show_lang = "CN";
      pageTabNull.value = true;
      break;
    }

    if (!tab.ENG.tabPageName) {
      showed_page.value = pageIndex + 1;
      tab.show_lang = "ENG";
      pageTabNull.value = true;
      break;
    }

    pageIndex++;
  }

  if (pageTabNull.value) {
    await nextTick();
    onInvalidSubmit(200);
  }

  return !pageTabNull.value;
}

function pageTabSubmit() {
  param_put.value.unitContentModels = [];

  if (param_put.value.isTabPage) {
    data_pageList.value.forEach((pageTab, page_index) => {
      blockSubmit("CN", pageTab, page_index);
      blockSubmit("ENG", pageTab, page_index);
    });
  } else {
    blockSubmit("CN", data_pageList.value[showed_page.value - 1]);
    blockSubmit("ENG", data_pageList.value[showed_page.value - 1]);
  }
}

function blockSubmit(lang, pageTab, page_index = 0) {
  const result = structuredClone(page_standard);
  result.lang = lang;
  result.sort = page_index + 1;
  result.tabPageName = pageTab[lang].tabPageName;

  if (pageTab[lang]?.blockList?.length) {
    pageTab[lang].blockList.forEach((block, block_index) => {
      block.sort = block_index + 1;

      switch (block.model) {
        case "title":
          result.modelTitles.push(block);
          break;
        case "content":
          result.modelContents.push(block);
          break;
        case "link":
          result.modelLinks.push(block);
          break;
        case "img":
          result.modelImgs.push(block);
          break;
        case "imgWord":
          result.modelImgWords.push(block);
          break;
        case "collapse":
          result.modelCollapses.push(block);
          break;
        case "file":
          result.modelFiles.push(block);
          break;
        case "table":
          result.modelTables.push(block);
          break;
        case "bullet":
          bulletSort(block);
          result.modelBullets.push(block);
          break;

        default:
          break;
      }
    });
  }

  // prevent for the unitContent is null
  if (!param_put.value.unitContentModels)
    param_put.value.unitContentModels = [];
  param_put.value.unitContentModels.push(result);
}

function bulletSort(block) {
  if (!block.bulletList?.length) return; // ---

  // block 本身就是我們的目標，把 bullet list 的資料分門別類到不同的 model bullet type 裡面
  block.modelBulletContents = [];
  block.modelBulletLinks = [];
  block.modelBulletImgs = [];
  block.modelBulletFiles = [];
  block.modelBulletTables = [];

  block.bulletList.forEach((group, groupIndex) => {
    group.bulletGroupId = groupIndex + 1;

    group.modelList.forEach((bullet, bulletIndex) => {
      bullet.bulletGroupId = group.bulletGroupId;
      bullet.sort = bulletIndex + 1;

      switch (bullet.model) {
        case "content":
          subBulletSort(bullet);
          block.modelBulletContents.push(bullet);
          break;
        case "link":
          subBulletSort(bullet);
          block.modelBulletLinks.push(bullet);
          break;
        case "img":
          subBulletSort(bullet);
          block.modelBulletImgs.push(bullet);
          break;
        case "file":
          subBulletSort(bullet);
          block.modelBulletFiles.push(bullet);
          break;
        case "table":
          subBulletSort(bullet);
          block.modelBulletTables.push(bullet);
          break;

        default:
          break;
      }
    });
  });

  function subBulletSort(bullet) {
    bullet.modelSubBullet[0].modelBulletContents = [];
    bullet.modelSubBullet[0].modelBulletLinks = [];
    bullet.modelSubBullet[0].modelBulletImgs = [];
    bullet.modelSubBullet[0].modelBulletFiles = [];
    bullet.modelSubBullet[0].modelBulletTables = [];

    if (!bullet.subBulletList?.length) return;

    bullet.subBulletList.forEach((subBullet, subBulletIndex) => {
      subBullet.sort = subBulletIndex + 1;

      switch (subBullet.model) {
        case "content":
          bullet.modelSubBullet[0].modelBulletContents.push(subBullet);
          break;
        case "link":
          bullet.modelSubBullet[0].modelBulletLinks.push(subBullet);
          break;
        case "img":
          bullet.modelSubBullet[0].modelBulletImgs.push(subBullet);
          break;
        case "file":
          bullet.modelSubBullet[0].modelBulletFiles.push(subBullet);
          break;
        case "table":
          bullet.modelSubBullet[0].modelBulletTables.push(subBullet);
          break;

        default:
          break;
      }
    });
  }
}

// -------
async function fileSubmit(lang, param_delete) {
  if (!lang) return;
  const file = file_box.value[`unitAnnexFile_${lang}`];
  if (file.fileId !== 0) return;
  if (file.fileName) {
    await postFileUpload(file_box.value[`unitAnnexFile_${lang}`]);
  } else {
    param_delete.fileId.push(
      data_get.value.info[`unitAnnexFile_${lang}`].fileId
    );
    await postFileDelete(param_delete);
  }
}

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { postReviewUnitContent, intParamPostReview } = store_review;
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

const reviewState = computed(() => {
  return (
    isReview &&
    param_put.value?.reviewStatus === "Reviewing" &&
    (isSuperManager ||
      userDepartment === data_get.value?.info?.departmentCode ||
      !data_get.value.info?.departmentCode)
  );
});

// re version ------
const store_reVersion = useReVersionStore();
const { reUnitContent } = store_reVersion;
const editReviewFailed = computed(
  () =>
    data_get.value?.info?.behaviorType === "Edit" &&
    data_get.value?.info?.reviewStatus === "ReviewFailed"
);

const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));
const reVerPermission = computed(() => {
  if (isSuperManager) return true;
  else if (isReview) return false;
  else return true;
});

// lightbox --------
const showLightBox = ref(false);

// preview -------
const store_preview = usePreview();
const { postTemporaryTtorageData, previewId } = storeToRefs(store_preview);
const { postTemporaryTtorage, deleteTemporaryTtorage } = store_preview;
const openPreview = async (i) => {
  pageTabSubmit();
  localStorage.removeItem("previewType");
  localStorage.removeItem("previewData");
  localStorage.removeItem("lvData");
  localStorage.removeItem("previewLanguage");
  localStorage.removeItem("previewTab");
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("lvData", JSON.stringify(lvDropdown.value));
  localStorage.setItem(
    "previewLanguage",
    JSON.stringify(data_pageList.value[showed_page.value - 1].show_lang)
  );
  localStorage.setItem("previewType", JSON.stringify(i));
  localStorage.setItem("previewTab", JSON.stringify(showed_page.value - 1));

  postTemporaryTtorageData.value.jsonString = JSON.stringify(param_put.value);

  document.querySelector("body").classList.add("play", "save");
  await postTemporaryTtorage();
  localStorage.setItem("previewDataId", JSON.stringify(previewId.value));
  document.querySelector("body").classList.remove("play", "save");
  const url = router.resolve({ name: "Preview" }).href;
  window.open(url, "_blank");
};

const closePreview = () => {
  show_previewLightbox.value = false;
  sessionStorage.removeItem("fromReviewSet");
};

// --------
const deleteModel = (sort, dataSrc) => {
  const deleteSort = dataSrc.findIndex((block) => block.sort === sort);

  dataSrc.splice(deleteSort, 1);
  // dragID.value++;
};

const sort = async (dataSrc) => { };

// watchEffect(() => {});

// 臨時功能 - 架構複製 -------
const TWtoENG = (pageSet_index) => {
  const TW_blockList_copy = JSON.parse(
    JSON.stringify(data_pageList.value[pageSet_index].CN.blockList)
  );

  data_pageList.value[pageSet_index].ENG.blockList = TW_blockList_copy;
};

// model fold ---
const status_modelFold = ref(false);
const modelFold = (page) => {
  page.blockList.forEach((model) => {
    model.showDropdown = false;
  });
  status_modelFold.value = true;
};

const modelExtend = (page) => {
  page.blockList.forEach((model) => (model.showDropdown = true));
  status_modelFold.value = false;
};

const onEnter = (e) => {
  const el = e.target;
  const tag = el.tagName;

  // 保留編輯需求：textarea / contenteditable（像 CKEditor）允許換行
  if (tag === 'TEXTAREA' || el.isContentEditable) return;

  // 支援 Ctrl/Cmd + Enter 一樣可以送出
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) return; // 讓原本的 submit 走

  // 其餘一律擋掉，避免誤送出
  e.preventDefault();
};
</script>

<template>
  <ConfirmLightBox :Fn_confirm="reUnitContent" :Fn_param1="currentBackStageId" nextRouteName="WebContentList">
    <template #title>是否恢復成線上版本?</template>
    <template #text>恢復後，現有資料將無法恢復</template>
  </ConfirmLightBox>

  <LightBox name="warnLightBox" :lightShow="showLightBox">
    <template #sayTitle>{{ put_errorMessage }}</template>

    <template #btnBox>
      <div class="btnBox">
        <router-link to="" title="關閉" class="btn grayLight" @click="showLightBox = false">
          <SvgImg name="del"></SvgImg>關閉
        </router-link>
      </div>
    </template>
  </LightBox>

  <LightBox name="warnLightBox" :lightShow="showLightBoxOverWrite">
    <template #sayTitle>是否覆蓋現有暫存檔案?</template>

    <template #btnBox>
      <div class="btnBox">
        <button title="確認" class="btn yellow" @click="overwriteSubmit()">
          <SvgImg name="check"></SvgImg>
          確認
        </button>

        <button title="關閉" class="btn grayLight" @click="showLightBoxOverWrite = false">
          關閉
        </button>
      </div>
    </template>
  </LightBox>

  <LightBoxPure class="sample_lightBox" deleteIcon :lightShow="show_sampleLightbox" @close="show_sampleLightbox = false"
    @click.self="show_sampleLightbox = false">
    <template #title>{{ show_sampleTitle }}</template>

    <template #default>
      <img v-if="show_sampleImgId === 1" src="@/assets/images/img/sample1.png" />
      <img v-else-if="show_sampleImgId === 2" src="@/assets/images/img/sample2.png" />
      <img v-else-if="show_sampleImgId === 3" src="@/assets/images/img/sample3.png" />
      <img v-else-if="show_sampleImgId === 4" src="@/assets/images/img/sample4.png" />
      <img v-else src="@/assets/images/img/sample5.png" />
    </template>
  </LightBoxPure>

  <LightBoxPure deleteIcon :lightShow="show_previewLightbox" @close="closePreview" @click.self="closePreview"
    mainBoxWidth="430px" mainBoxHeight="256px">
    <template #default>
      <div class="preview_lightBox">
        <p>請點選預覽按鈕查看畫面</p>
        <div class="btnBox editBtn">
          <a href="javascript:;" class="btn yellow" @click="openPreview(2)">
            <SvgImg name="search"></SvgImg> 預覽
          </a>
        </div>
      </div>
    </template>
  </LightBoxPure>

  <div v-if="data_get.status" class="Card" :class="{
    noEdit:
      param_put.reviewStatus === 'Reviewing' || (isReview && !isSuperManager),
  }">
    <Form id="form_webContent" name="form_webContent" @submit="formSubmit" @invalid-submit="onInvalidSubmit"
      @keydown.enter.capture="onEnter" :validation-schema="schema" v-slot="{ errors }" class="editBox"
      autocomplete="off">
      <div class="row">
        <CalloutReviewEdit class="col-lg-12 statusDisplay" :frontHasData="true" :isReview="isReview"
          :reviewInfo="param_put" />

        <div class="col-lg-12">
          <span class="sTitle">單元名稱</span>
          <p class="onlyText">{{ param_put?.path_CN }}</p>
        </div>

        <div class="col-lg-12 d-flex flex-column gap-1rem">
          <template v-for="(lv, index) in lvDropdown" :key="lv">
            <div class="selectBox">
              <span class="sTitle">第{{ index + 1 }}層分類</span>
              <label>
                <select v-model="lv.current" @change="lvChange($event.target.value, index)">
                  <option :value="0">本層</option>
                  <option v-for="item in lv.data" :key="item.value" :value="item.value">
                    {{ item.text_CN }}
                  </option>
                </select>
                <b>
                  <SvgImg name="rightArrow"></SvgImg>
                </b>
              </label>
            </div>
          </template>
        </div>

        <!-- 內容類型 -->
        <div class="col-lg-12">
          <div class="RCBox">
            <span class="sTitle">內容類型</span>
            <div class="editRCBox">
              <template v-for="option in dropdown_unitContentType.infos" :key="option.value">
                <label class="radio">
                  <input type="radio" :value="option.value" v-model="param_put.unitContentTypeId" />
                  <b></b>
                  {{ option.text_CN }}
                </label>
              </template>
            </div>
          </div>
        </div>

        <!-- 顯示對應區塊 -->
        <template v-if="param_put.unitContentTypeId === 2">
          <div class="col-lg-12">
            <label class="textType"><span class="sTitle">連結</span></label>
            <div class="laminate">
              <label class="textType col-lg-12">
                <span class="sTitle">繁中</span>
                <input type="text" v-model="param_put.unitLink_CN" placeholder="連結" />
              </label>

              <label class="textType col-lg-12">
                <span class="sTitle">Link</span>
                <input type="text" v-model="param_put.unitLink_ENG" placeholder="English" /></label>
            </div>
          </div>
          <div class="col-lg-6">
            <div class="RCBox">
              <span class="sTitle">顯示方式</span>
              <div class="box">
                <label>
                  <input type="radio" value="true" v-model="param_put.linkMode" />
                  <b></b>
                  開新視窗
                </label>
                <label>
                  <input type="radio" value="false" v-model="param_put.linkMode" />
                  <b></b>
                  原地跳轉
                </label>
              </div>
            </div>
          </div>
        </template>

        <template v-if="param_put.unitContentTypeId === 3">
          <div class="col-lg-6">
            <div class="imgUpBox plural file">
              <span class="sTitle">中文版</span>
              <label class="imgUp">
                <div :class="{ errorType: errors.unitAnnexFile_CN }">
                  <Field type="file" name="unitAnnexFile_CN" @change="fileUpload($event, 'CN')"
                    accept=".jpg,.jpeg,.png,.gif,.xlsx,.pdf,.docx,.ppt" />
                  <p>
                    <span>選取檔案上傳</span>
                    <span>點擊瀏覽您的檔案</span>
                  </p>
                </div>
                <b class="remind">
                  檔案大小限制
                  {{ file_sizeLimit / 1024 / 1024 }}Mb，限 {{ file_typeMsg }}
                </b>
              </label>
              <p class="errorMessage" v-show="errors.unitAnnexFile_CN">
                {{ errors.unitAnnexFile_CN }}
              </p>

              <div class="showFileBox" v-show="file_box.unitAnnexFile_CN.fileName">
                <ul>
                  <li :class="file_box.unitAnnexFile_CN.fileType">
                    <a :href="file_box.unitAnnexFile_CN.filePath" target="_blank" @click.prevent="
                      fileDownload(file_box.unitAnnexFile_CN.filePath)
                      " class="name">
                      <b>{{ file_box.unitAnnexFile_CN.fileName }}</b>
                    </a>

                    <a href="javascript:;" title="刪除" class="del" @click="fileDelete('CN')">
                      <SvgImg name="del"></SvgImg>
                    </a>
                  </li>
                </ul>
                <div class="btnBox">
                  <router-link to="" title="刪除" @click="fileDelete('CN')" class="btn redLight">
                    <SvgImg name="del"></SvgImg>刪除
                  </router-link>
                </div>
              </div>
            </div>
          </div>

          <div class="col-lg-6">
            <div class="imgUpBox plural file">
              <span class="sTitle">英文版</span>
              <label class="imgUp">
                <div :class="{ errorType: errors.unitAnnexFile_ENG }">
                  <Field type="file" name="unitAnnexFile_ENG" @change="fileUpload($event, 'ENG')"
                    accept=".jpg,.jpeg,.png,.gif,.xlsx,.pdf,.docx,.ppt" />
                  <p>
                    <span>選取檔案上傳</span>
                    <span>點擊瀏覽您的檔案</span>
                  </p>
                </div>
                <b class="remind">
                  檔案大小限制
                  {{ file_sizeLimit / 1024 / 1024 }}Mb，限 {{ file_typeMsg }}
                </b>
              </label>
              <p class="errorMessage" v-show="errors.unitAnnexFile_ENG">
                {{ errors.unitAnnexFile_ENG }}
              </p>
              <div class="showFileBox" v-show="file_box.unitAnnexFile_ENG.fileName">
                <ul>
                  <li :class="file_box.unitAnnexFile_ENG.fileType">
                    <a :href="file_box.unitAnnexFile_ENG.filePath" target="_blank" @click.prevent="
                      fileDownload(file_box.unitAnnexFile_ENG.filePath)
                      " class="name">
                      <b>{{ file_box.unitAnnexFile_ENG.fileName }}</b>
                    </a>

                    <a href="javascript:;" title="刪除" class="del" @click="fileDelete('ENG')">
                      <SvgImg name="del"></SvgImg>
                    </a>
                  </li>
                </ul>

                <div class="btnBox">
                  <router-link to="" title="刪除" @click="fileDelete('ENG')" class="btn redLight">
                    <SvgImg name="del"></SvgImg>刪除
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- <pre>{{ data_pageList }}</pre> -->
        <template v-if="param_put.unitContentTypeId === 4">
          <div class="col-lg-12">
            <div class="selectBox">
              <span class="sTitle">排版模式
                <b class="remind" v-if="param_put.contentModel === '01'">使用原始碼模式請記得切換回預覽模式再進行存檔，以免造成原始碼遺失</b>
              </span>

              <label>
                <select v-model="param_put.contentModel">
                  <option v-for="option in dropdown_contentModel" :key="option.value" :value="option.value">
                    {{ option.text_CN }}
                  </option>

                  <!-- <option value="01">編輯器</option>
                  <option value="02">圖文模組</option> -->
                  <!-- <option value="03">頁籤</option> -->
                </select>
                <b>
                  <SvgImg name="rightArrow"></SvgImg>
                </b>
              </label>
            </div>
          </div>

          <template v-if="param_put.contentModel === '01'">
            <div class="col-lg-12">
              <div class="tabStyle">
                <button type="button" class="tab" :class="{ focus: pageTab_ckeditor === 'TChinese' }"
                  @click.prevent="pageTab_ckeditor = 'TChinese'">
                  中文
                </button>
                <button type="button" class="tab" :class="{ focus: pageTab_ckeditor === 'English' }"
                  @click.prevent="pageTab_ckeditor = 'English'">
                  English
                </button>
              </div>

              <div v-show="pageTab_ckeditor === 'TChinese'">
                <CKEditor class="TChinese full" :class="{ error: CKE_empty }" :disabled="reviewState"
                  :modelValue="param_put.unitContent_CN" @update:modelValue="(newValue) => CKE_TC_update(newValue)" />
              </div>

              <div v-show="pageTab_ckeditor === 'English'">
                <CKEditor class="full" :disabled="reviewState" :modelValue="param_put.unitContent_ENG"
                  @update:modelValue="
                    (newValue) =>
                      editorTrans(newValue, param_put, 'unitContent_ENG')
                  " />
              </div>
              <p class="errorMessage" v-if="CKE_empty">此為必填欄位</p>
            </div>

            <div class="col-lg-12">
              <span class="sTitle">編輯器CSS</span>
              <label for="">
                <textarea v-model="param_put.unitHtmlStyle"> </textarea>
              </label>
            </div>
          </template>

          <div class="col-lg-12" v-if="param_put.contentModel === '02'">
            <div class="RCBox">
              <div class="box">
                <label>
                  <input type="checkbox" v-model="param_put.isTabPage" />
                  <b></b>
                  頁籤模式
                </label>
              </div>
            </div>

            <div class="imgTextBlock">
              <ul v-if="param_put.isTabPage" class="pageTab">
                <li v-for="tab in data_pageList" :key="tab.sort" class="tab" :class="{
                  focus: showed_page === tab.sort,
                  lastTab: tab.sort === data_pageList.length,
                }" @click="showed_page = tab.sort">
                  <p class="tab_name">
                    {{
                      (
                        tab.show_lang === "CN"
                          ? tab.CN.tabPageName
                          : tab.ENG.tabPageName
                      )
                        ? tab.show_lang === "CN"
                          ? tab.CN.tabPageName
                          : tab.ENG.tabPageName
                        : "未命名"
                    }}

                    <!-- {{ tab.CN.tabPageName ? tab.CN.tabPageName : "未命名" }} -->
                  </p>

                  <Icons v-show="showed_page === tab.sort" name="delete_circle" class="delete_icon noEdit"
                    @click.stop="deletePageTab(tab.sort)" />
                </li>

                <li class="addPage noEdit" @click="addPageTab()">
                  <Icons name="add_circle" />
                </li>
              </ul>

              <template v-for="(pageSet, pageSet_index) in data_pageList" :key="pageSet?.sort">
                <div v-if="showed_page === pageSet.sort" class="block_wrapper"
                  :class="{ has_pageTab: param_put.isTabPage }">
                  <div class="tabStyle mb0">
                    <button type="button" class="tab" :class="{ focus: pageSet?.show_lang === 'CN' }"
                      @click="pageSet.show_lang = 'CN'">
                      中文
                    </button>

                    <button type="button" class="tab" :class="{ focus: pageSet?.show_lang === 'ENG' }"
                      @click.prevent="pageSet.show_lang = 'ENG'">
                      English
                    </button>

                    <button type="button" class="tab noEdit" @click="TWtoENG(pageSet_index)">
                      中文架構 → 英文架構
                    </button>
                  </div>

                  <label v-if="param_put.isTabPage" class="textType" :class="{ errorType: pageTabNull }">
                    <span class="sTitle">頁籤名稱</span>
                    <input v-model="pageSet[pageSet.show_lang].tabPageName" type="text" placeholder="頁籤名稱"
                      @input="pageTabNull = false" />
                    <p class="errorMessage" v-show="pageTabNull">
                      請填寫頁籤名稱
                    </p>
                  </label>

                  <template v-for="(page, key, index) in pageSet" :key="index">
                    <div v-if="key === pageSet.show_lang" ref="blockBoxRef" class="block_box">
                      <aside class="fn_wrapper">
                        <ul class="fn_box">
                          <template v-for="item in block_sidebar" :key="item.id">
                            <li class="fn unSelect" @click="
                              sidebarAddModel(
                                item.data_standard,
                                pageSet,
                                page
                              )
                              ">
                              <p>{{ item.name }}</p>
                              <Icons name="add" />
                            </li>
                          </template>
                        </ul>

                        <ul class="sampleBtn_box">
                          <li class="sampleBtn" @click="showSampleLightbox(1, '樣式一')">
                            <p>樣式一</p>
                            <Icons name="search" />
                          </li>
                          <li class="sampleBtn" @click="showSampleLightbox(2, '樣式二')">
                            <p>樣式二</p>
                            <Icons name="search" />
                          </li>
                          <li class="sampleBtn" @click="showSampleLightbox(3, '樣式三')">
                            <p>樣式三</p>
                            <Icons name="search" />
                          </li>
                          <li class="sampleBtn" @click="showSampleLightbox(4, '樣式四')">
                            <p>樣式四</p>
                            <Icons name="search" />
                          </li>
                          <li class="sampleBtn" @click="showSampleLightbox(5, '樣式五')">
                            <p>樣式五</p>
                            <Icons name="search" />
                          </li>
                        </ul>

                        <div class="foldBtn_box">
                          <button v-if="!status_modelFold" type="button" class="foldBtn" @click="modelFold(page)">
                            全部收合
                          </button>
                          <button v-else type="button" class="foldBtn" @click="modelExtend(page)">
                            全部展開
                          </button>
                        </div>
                      </aside>

                      <DD v-if="page.blockList?.length" v-model="page.blockList" class="block" group="blockList"
                        handle=".dragSpot" item-key="blockList" :animation="100" :force-fallback="true"
                        :scroll-sensitivity="2000" @change="sort()">
                        <template #item="{ element: node }">
                          <ul>
                            <!-- 標題模組 -->
                            <ModelTitle v-if="node.model === 'title'" :data_model="node"
                              :dropdown_title="dropdown_m_title" @delete="deleteModel(node.sort, page.blockList)" />
                            <!-- 內文模組 -->
                            <ModelContent v-else-if="node.model === 'content'" :dropdown_content="dropdown_m_content"
                              :data_model="node" @delete="deleteModel(node.sort, page.blockList)" />
                            <!-- 連結Link -->
                            <ModelLink v-else-if="node.model === 'link'" :data_model="node"
                              :dropdown_link="dropdown_m_link" @delete="deleteModel(node.sort, page.blockList)" />
                            <!-- 圖片Img -->
                            <ModelImg v-else-if="node.model === 'img'" :data_model="node"
                              @delete="deleteModel(node.sort, page.blockList)"
                              @imgUpload="(event) => imgUpload(event, node)" @imgDelete="imgDelete(node)" />
                            <!-- 圖文模組 -->
                            <ModelImgWord v-else-if="node.model === 'imgWord'" :data_model="node"
                              :dropdown_title="dropdown_m_title" @delete="deleteModel(node.sort, page.blockList)"
                              @imgUpload="(event) => imgUpload(event, node)" @imgDelete="imgDelete(node)" />
                            <!-- 圖文收合 -->
                            <ModelCollapse v-else-if="node.model === 'collapse'" :data_model="node"
                              @delete="deleteModel(node.sort, page.blockList)"
                              @imgUpload="(event) => imgUpload(event, node)" @imgDelete="imgDelete(node)" />
                            <!-- 清單模組 -->
                            <ModelBullet v-else-if="node.model === 'bullet'" :data_model="node" :disabled="reviewState"
                              :dropdown_bullet="dropdown_m_bullet" @delete="deleteModel(node.sort, page.blockList)" />
                            <!-- 文件下載 -->
                            <ModelFile v-else-if="node.model === 'file'" :data_model="node"
                              :dropdown_file="dropdown_m_file" @delete="deleteModel(node.sort, page.blockList)" />
                            <!-- 表格模組 -->
                            <ModelTable v-else-if="node.model === 'table'" :data_model="node" :disabled="reviewState"
                              :dropdown_table="dropdown_m_table" @delete="deleteModel(node.sort, page.blockList)" />
                          </ul>
                        </template>
                      </DD>

                      <div v-else class="block">
                        <p class="c_darkLight">請新增模組</p>
                      </div>
                    </div>
                  </template>
                </div>
              </template>
            </div>
          </div>
        </template>

        <div class="col-lg-12" v-if="param_put.unitContentTypeId === 5">
          <div class="selectBox">
            <span class="sTitle">程式模板*</span>
            <label>
              <select v-model.number="param_put.programModelId">
                <option v-for="item in dropdown_programModel.infos" :key="item.value" :value="item.value">
                  {{ item.text_CN }}
                </option>
              </select>
              <b>
                <SvgImg name="rightArrow"></SvgImg>
              </b>
            </label>
          </div>
        </div>

        <div class="col-lg-12" v-if="
          param_put.unitContentTypeId === 4 ||
          param_put.unitContentTypeId === 5
        ">
          <div class="seoBox">
            <div class="col-lg-12">
              <span class="sTitle">SEO-Title</span>
              <label class="textType col-lg-12">
                <input type="text" v-model="param_put.seO_Title" />
                <b class="remind">沒有設定會使用標題替代</b>
              </label>
            </div>
            <div class="col-lg-12">
              <span class="sTitle">SEO-DesCription</span>
              <label class="textType col-lg-12">
                <textarea v-model="param_put.seO_DesCription"></textarea>
              </label>
            </div>
            <div class="col-lg-12">
              <span class="sTitle">
                SEO-Keywords
                <b>請勿輸入"，逗號"</b>
              </span>
              <div class="keywordsBox">
                <template v-for="(item, i) in param_put.seO_Keywords">
                  <label class="textType">
                    <input type="text" class="keywords" v-model="param_put.seO_Keywords[i]" />
                  </label>
                </template>
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-12 mb_1rem" v-if="
          data_get?.info?.temporarySaveSubmitReviewRemark &&
          data_get.info.reviewStatus !== 'Reviewing' && data_get.info.reviewStatus !== 'ReviewSuccess'
        ">
          <span class="sTitle" v-if="data_get?.info?.isTemporarySave">送審備註：{{ data_get?.info?.submitReviewRemark
          }}</span>
          <span class="sTitle" v-else>送審備註：{{
            data_get?.info?.temporarySaveSubmitReviewRemark
          }}</span>
        </div>

        <div class="reviewBox col-lg-12" v-if="data_get?.info">
          <div class="col-lg-12">
            <span class="sTitle">送審備註</span>
            <label>
              <textarea v-if="data_get.info?.reviewStatus === 'Reviewing'"
                v-model="data_get.info.temporarySaveSubmitReviewRemark" class="m_h_150px inReview" />
              <textarea v-else v-model="param_put.submitReviewRemark" class="m_h_150px" />
            </label>
          </div>
        </div>

        <ReviewBox v-if="reviewState" class="col-lg-12" :currentBackStageId="currentBackStageId" :errors="errors"
          :behaviorType="param_put.behaviorType" />
      </div>
    </Form>

    <div class="btnBox editBtn">
      <a href="javascript:;" class="btn yellow" @click="openPreview(2)" v-if="param_put.unitContentTypeId === 4">
        <SvgImg name="search"></SvgImg> 預覽
      </a>

      <button v-if="editReviewFailed && reVerPermission" title="恢復成線上版" class="btn blueLight"
        @click="showConfirmLightBox = true">
        <SvgImg name="return"></SvgImg>恢復成線上版
      </button>

      <button v-if="param_put.reviewStatus !== 'Reviewing' && reVerPermission" title="暫存" class="btn line_green"
        @click.prevent="temporarySave()">
        <Icons name="save_disk" />
        暫存
      </button>

      <button v-if="
        edit_actionBtnName(
          reviewState,
          param_put.reviewStatus,
          isSuperManager,
          isReview
        )
      " type="submit" :title="edit_actionBtnName(
        reviewState,
        param_put.reviewStatus,
        isSuperManager
      )
        " class="btn green save" form="form_webContent" @keypress.enter.prevent="">
        <SvgImg name="upload"></SvgImg>
        {{
          edit_actionBtnName(
            reviewState,
            param_put.reviewStatus,
            isSuperManager
          )
        }}
      </button>

      <router-link :to="{ name: 'WebContentList' }" title="返回列表" class="btn grayLight">
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
