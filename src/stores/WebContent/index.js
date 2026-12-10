import { defineStore } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiDeleteUnit,
  apiGetUnitContent,
  apiPutUnitContent,
  apiGetWebContent,
} from "@/api/unit";

export const useWebContent = defineStore("useWebContent", () => {
  // get -------
  const int_param_get = {
    unitBackStageId: null,
    unitParentId: null,
    unitContentTypeId: null,
    keyword: "",
    isList: true,
    isReview: false,
    isPage: true,
    currentPage: 1,
    pageSize: 10,
    orderBy: "",
    isDesc: false,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });

  // const data_editContent = ref({
  //   info: {},
  //   infos: [],
  //   totalCount: null,
  //   status: false,
  // });

  const getUnitContent = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetUnitContent(param);

      dataStore.info = res.data.info;
      dataStore.infos = res.data.infos;
      dataStore.totalCount = res.data.totalCount;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
    } catch (error) {
      
    }
  };

  // web content only
  const getWebContent = async (id, dataStore = data_get.value) => {
    try {
      const res = await apiGetWebContent(id);
      dataStore.info = res.data.info;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
    } catch (error) {
      
    }
  };

  // put -------
  const int_param_put = {
    unitBackStageId: null,
    unitParentId: 0,
    unitContentTypeId: null,
    unitContent_CN: "",
    unitContent_ENG: "",
    unitContent_JP: "",

    programModelId: 1,
    // unitAnnexFile: {
    //   fileName: "",
    //   fileBase64String: "",
    //   filePath: "",
    //   fileId: 0,
    //   imageReplaceText: "",
    // },

    // ---
    unitLink: "",
    unitLink_CN: "string",
    unitLink_ENG: "string",
    // ---

    unitProgramContent_CN: "",
    unitProgramContent_ENG: "",
    unitProgramContent_JP: "",

    linkMode: false,
    unitHtmlStyle: "",
    seO_Title: "",
    seO_Keywords: ["", "", "", "", ""],
    seO_DesCription: "",

    // 暫存功能 -------
    modifyDate: null,
    modifyUser: null,
    isConfirmToModify: false,
    isSubmitReview: false,

    // 圖文模組 -------
    contentModel: "01",
    isTabPage: false,
    unitContentModels: [
      // {
      //   lang: "",
      //   tabPageName: "",
      //   // unitContent: "",
      //   sort: 0, // 當作頁籤的ID，順便排序
      //   modelTitles: [],
      //   modelContents: [],
      //   modelLinks: [],
      //   modelImgs: [],
      //   modelImgWords: [],
      //   modelCollapses: [],
      //   modelFiles: [],
      //   modelTables: [],
      //   modelBullets: [],
      // },
    ],

    reviewrRemark: "",
    submitReviewRemark: "",

    modifyDate: null, // 維護時間
    modifyUser: null, // 維護人
    isConfirmToModify: false, // 使用者是否同意修改
    isSubmitReview: false, // 是否送審
  };

  const { cloned: param_put, sync: intParamPut } = useCloned(int_param_put);

  // const param_put = ref({
  //   unitBackStageId: null,
  //   unitParentId: 0,
  //   unitContentTypeId: null,
  //   unitContent_CN: "",
  //   unitContent_ENG: "",
  //   unitContent_JP: "",

  //   programModelId: 1,
  //   // unitAnnexFile: {
  //   //   fileName: "",
  //   //   fileBase64String: "",
  //   //   filePath: "",
  //   //   fileId: 0,
  //   //   imageReplaceText: "",
  //   // },

  //   // ---
  //   unitLink: "",
  //   unitLink_CN: "string",
  //   unitLink_ENG: "string",
  //   // ---

  //   unitProgramContent_CN: "",
  //   unitProgramContent_ENG: "",
  //   unitProgramContent_JP: "",

  //   linkMode: false,
  //   unitHtmlStyle: "",
  //   seO_Title: "",
  //   seO_Keywords: ["", "", "", "", ""],
  //   seO_DesCription: "",

  //   // 圖文模組 -------
  //   contentModel: "01",
  //   isTabPage: false,
  //   unitContentModels: [
  //     // {
  //     //   lang: "",
  //     //   tabPageName: "",
  //     //   // unitContent: "",
  //     //   sort: 0, // 當作頁籤的ID，順便排序
  //     //   modelTitles: [],
  //     //   modelContents: [],
  //     //   modelLinks: [],
  //     //   modelImgs: [],
  //     //   modelImgWords: [],
  //     //   modelCollapses: [],
  //     //   modelFiles: [],
  //     //   modelTables: [],
  //     //   modelBullets: [],
  //     // },
  //   ],

  //   reviewrRemark: "",
  //   submitReviewRemark: "",
  // });

  const putUnitContent = async (param = param_put.value) => {
    try {
      const res = await apiPutUnitContent(param);
      return res;
    } catch (error) {
      
    }
  };

  // const param_putUnitContent = ref({
  //   unitBackStageId: null,
  //   unitParentId: 0,
  //   unitContentTypeId: null,
  //   unitContent_CN: "",
  //   unitContent_ENG: "",
  //   unitContent_JP: "",
  //   programModelId: 0,
  //   unitAnnexFile: {
  //     fileName: "",
  //     fileBase64String: "",
  //     filePath: "",
  //     fileId: 0,
  //     imageReplaceText: "",
  //   },
  //   unitLink: "",
  //   unitProgramContent_CN: "",
  //   unitProgramContent_ENG: "",
  //   unitProgramContent_JP: "",
  //   linkMode: false,
  //   unitHtmlStyle: "",
  //   seO_Title: "",
  //   seO_Keywords: ["", "", "", "", ""],
  //   seO_DesCription: "",
  //   graphicLayoutImageProportion: "",
  //   graphicLayoutImageSide: "",
  //   graphicLayoutTypeSetting: "",
  //   graphicLayoutTitle_CN: "",
  //   graphicLayoutTitle_ENG: "",
  //   graphicLayoutTitle_JP: "",
  //   graphicLayoutTextContent_CN: "",
  //   graphicLayoutTextContent_ENG: "",
  //   graphicLayoutTextContent_JP: "",
  //   contentModel: "",
  //   graphicLayoutImage: {
  //     fileName: "",
  //     fileBase64String: "",
  //     filePath: "",
  //     fileId: 0,
  //     imageReplaceText: "",
  //   },
  //   reviewrRemark: "", // unknown ---
  // });

  // delete -------
  const deleteUnit = async (id) => {
    try {
      const res = await apiDeleteUnit(id);
      return res;
    } catch (error) {
      
    }
  };

  // img text model -------
  // dropdown standard -------
  const dropdown_m_title = [
    {
      name: "樣式一",
      info: "(字級24px、橘色粗體字形)",
      value: "1",
    },
    {
      name: "樣式二",
      info: "(字級24px)",
      value: "2",
    },
    {
      name: "樣式三",
      info: "(字級20px、加點 ●)",
      value: "3",
    },
    {
      name: "樣式四",
      info: "(字級20px)",
      value: "4",
    },
    {
      name: "樣式五",
      info: "(字級20px、底色為黃色)",
      value: "5",
    },
  ];
  const dropdown_m_content = [
    { value: "1", name: "樣式一", info: "(內文 16px)" },
    { value: "2", name: "樣式二", info: "(註解 13px)" },
  ];
  const dropdown_m_link = [
    {
      name: "樣式一",
      info: "(方框白底)",
      value: "1",
    },
    {
      name: "樣式二",
      info: "(按鈕樣式)",
      value: "2",
    },
    {
      name: "樣式三",
      info: "(YouTube 影音)",
      value: "3",
    },
  ];
  const dropdown_m_file = [
    {
      name: "樣式一",
      info: "(卡片樣式)",
      value: "1",
    },
    {
      name: "樣式二",
      info: "(框線樣式)",
      value: "2",
    },
  ];
  const dropdown_m_table = [
    {
      name: "樣式一",
      value: "1",
    },
    {
      name: "樣式二",
      value: "2",
    },
    {
      name: "樣式三",
      value: "3",
    },
    {
      name: "樣式四",
      value: "4",
    },
    {
      name: "樣式五",
      value: "5",
    },
    {
      name: "樣式六",
      value: "6",
    },
  ];
  const dropdown_m_bullet = [
    {
      name: "樣式一",
      info: "(有白框)",
      value: "1",
    },
    {
      name: "樣式二",
      info: "(無白框)",
      value: "2",
    },
  ];

  const radio_m_subBullet = [
    { name: "無", value: "" },
    { name: "樣式一", value: "1" },
    { name: "樣式二", value: "2" },
    { name: "樣式三", value: "3" },
    { name: "樣式四", value: "4" },
    { name: "樣式五", value: "5" },
    { name: "樣式六", value: "6" },
    { name: "樣式七", value: "7" },
    { name: "樣式八", value: "8" },
  ];

  // lv3 bullet -------
  const standard_lv3Bullet = {
    content: {
      bulletGroupId: 1,
      model: "content",

      contentType: "1",
      content: "",

      subBulletType: "",
      modelSubBullet: [],
      subBulletList: [],
      sort: null,
      hasSubBullet: false,
    },
    link: {
      bulletGroupId: 1,
      model: "link",

      link: "",
      linkName: "",
      linkType: "1",

      subBulletType: "",
      modelSubBullet: [],
      subBulletList: [],
      sort: null,
      hasSubBullet: false,
    },
    img: {
      bulletGroupId: 1,
      model: "img",

      fileBase64String: "",
      fileReplaceText: "",
      fileName: "",
      imgAlign: "left",
      imgWidth: null,

      filePath: "",
      errMsg: "",

      subBulletType: "",
      modelSubBullet: [],
      subBulletList: [],
      sort: null,
      hasSubBullet: false,
    },
    file: {
      bulletGroupId: 1,
      model: "file",

      fileType: "1",
      modelBulletFileLists: [
        {
          fileBase64String: "",
          fileReplaceText: "",
          fileName: "",
          sort: null,
        },
      ],

      subBulletType: "",
      modelSubBullet: [],
      subBulletList: [],
      sort: null,
      hasSubBullet: false,
    },
    table: {
      bulletGroupId: 1,
      model: "table",

      tableType: "1",
      thWidthMob1: null,
      thWidthMob2: null,

      modelBulletTableHeads: [
        {
          thId: 1,
          thTitle: "",
          thWidth: null,
          // thWidthMobile: 50,
          align: "left",
          verticalAlign: "",
          sort: 1,
        },
        {
          thId: 2,
          thTitle: "",
          thWidth: null,
          // thWidthMobile: 50,
          align: "left",
          verticalAlign: "",
          sort: 2,
        },
      ],
      modelBulletTableTrs: [
        {
          trId: 1,
          groupTrId: null,

          sort: 1,
          modelBulletTableTds: [
            {
              thId: 1,
              trId: 1,
              tdValue: "",
            },
            {
              thId: 2,
              trId: 1,
              tdValue: "",
            },
          ],
        },
      ],

      subBulletType: "",
      modelSubBullet: [],
      subBulletList: [],
      sort: null,
      hasSubBullet: false,
    },
  };

  // lv4 bullet -------
  const standard_lv4Bullet = {
    model: "edit", // table
    tableType: "6",
    modelBulletTableHeads: [],
    modelBulletTableTrs: [],
    editorContent: "",
    sort: null,
  };

  return {
    // data_getDummy,
    data_get,
    dropdown_m_bullet,
    dropdown_m_content,
    dropdown_m_file,
    dropdown_m_link,
    dropdown_m_table,
    dropdown_m_title,
    param_get,
    param_put,
    radio_m_subBullet,
    standard_lv3Bullet,

    deleteUnit,
    getUnitContent,
    getWebContent,
    intParamGet,
    intParamPut,
    putUnitContent,
  };
});
