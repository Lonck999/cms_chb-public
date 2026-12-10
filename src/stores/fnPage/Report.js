import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostReport,
  apiGetReport,
  apiPutReport,
  apiDeleteReport,
} from "@/api/FnPage/report";
import { useFileStore } from "@/stores/File";

export const useReportStore = defineStore("useReportStore", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  // general -------
  const upload_standard = {
    CN: {
      file: {
        primaryKey: null,
        pathNumber: 42,
        tableName: "ReportsBackStage",
        uploadType: "Chinese",
        isSingle: true,
      },
      cover: {
        primaryKey: null,
        pathNumber: 100,
        tableName: "ReportsBackStage",
        uploadType: "ChineseImage",
        isSingle: true,
      },
    },
    ENG: {
      file: {
        primaryKey: null,
        pathNumber: 43,
        tableName: "ReportsBackStage",
        uploadType: "English",
        isSingle: true,
      },
      cover: {
        primaryKey: null,
        pathNumber: 101,
        tableName: "ReportsBackStage",
        uploadType: "EnglishImage",
        isSingle: true,
      },
    },
  };

  // create -------
  const int_param_post = {
    year: null,
    category: "01",
    title_CN: "",
    title_ENG: "",
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postReport = async (param = param_post.value) => {
    try {
      const res = await apiPostReport(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    ReportBackStageId: null,
    Year: null,
    Category: "",
    Keyword: "",
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: false,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });

  const getReport = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetReport(param);
      dataStore.info = res.data.info;
      dataStore.infos = res.data.infos;
      dataStore.totalCount = res.data.totalCount;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
      dataStore.remark = res.data.remark;
    } catch (error) {
      
    }
  };

  // put -------
  const param_put = ref({
    reportBackStageId: null,
    year: null,
    category: "",
    title_CN: "",
    title_ENG: "",
    reviewrRemark: "",
  });

  const putReport = async (param = param_put.value) => {
    try {
      const res = await apiPutReport(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteReport = async (ID) => {
    try {
      const res = await apiDeleteReport(ID);
      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    int_param_get,
    param_get,
    param_post,
    param_put,
    upload_standard,
    deleteReport,
    getReport,
    intParamGet,
    intParamPost,
    postReport,
    putReport,
  };
});
