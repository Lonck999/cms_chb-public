import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostFinancialAnnual,
  apiGetFinancialAnnual,
  apiPutFinancialAnnual,
  apiDeleteFinancialAnnual,
} from "@/api/FnPage/financial";
import { useFileStore } from "@/stores/File";

export const useFinancialAnnual = defineStore("useFinancialAnnual", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  // general -------
  const upload_standard = {
    CN: {
      file: {
        primaryKey: null,
        pathNumber: 58,
        tableName: "FinancialAnnualsBackStage",
        uploadType: "Chinese",
        isSingle: true,
      },
      cover: {
        primaryKey: null,
        pathNumber: 110,
        tableName: "FinancialAnnualsBackStage",
        uploadType: "ChineseImage",
        isSingle: true,
      },
    },
    ENG: {
      file: {
        primaryKey: null,
        pathNumber: 59,
        tableName: "FinancialAnnualsBackStage",
        uploadType: "English",
        isSingle: true,
      },
      cover: {
        primaryKey: null,
        pathNumber: 111,
        tableName: "FinancialAnnualsBackStage",
        uploadType: "EnglishImage",
        isSingle: true,
      },
    },
  };

  // create -------
  const int_param_post = {
    year: null,
    title_CN: "",
    title_ENG: "",
    link_CN: "",
    link_ENG: "",
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postFinancialAnnual = async (param = param_post.value) => {
    try {
      const res = await apiPostFinancialAnnual(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    FinancialAnnualBackStageId: null,
    Year: null,
    Keyword: "",
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: false,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });

  const getFinancialAnnual = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetFinancialAnnual(param);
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
    financialAnnualBackStageId: null,
    year: null,
    title_CN: "",
    title_ENG: "",
    link_CN: "",
    link_ENG: "",
    reviewrRemark: "",
  });

  const putFinancialAnnual = async (param = param_put.value) => {
    try {
      const res = await apiPutFinancialAnnual(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteFinancialAnnual = async (ID) => {
    try {
      const res = await apiDeleteFinancialAnnual(ID);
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
    deleteFinancialAnnual,
    getFinancialAnnual,
    intParamGet,
    intParamPost,
    postFinancialAnnual,
    putFinancialAnnual,
  };
});
