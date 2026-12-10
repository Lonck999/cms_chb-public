import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostCompanyRule,
  apiDeleteCompanyRule,
  apiGetCompanyRule,
  apiPutCompanyRule,
  apiPutCompanyRuleSort,
} from "@/api/FnPage/companyRule.js";
import { useFileStore } from "@/stores/File";

export const useCompanyRuleStore = defineStore("useCompanyRuleStore", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  // general -------
  const upload_standard = {
    CN: {
      file: {
        primaryKey: null,
        pathNumber: 50,
        tableName: "CompanyRuleListsBackStage",
        uploadType: "Chinese",
        isSingle: true,
      },
    },
    ENG: {
      file: {
        primaryKey: null,
        pathNumber: 51,
        tableName: "CompanyRuleListsBackStage",
        uploadType: "English",
        isSingle: true,
      },
    },
  };

  // create -------
  const int_param_post = {
    category: "01",
    title_CN: "",
    title_ENG: "",
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postCompanyRule = async (param = param_post.value) => {
    try {
      const res = await apiPostCompanyRule(param);

      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    CompanyRuleBackStageId: null,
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

  const getCompanyRule = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetCompanyRule(param);
      dataStore.info = res.data.info;
      dataStore.infos = res.data.infos;
      dataStore.totalCount = res.data.totalCount;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
      dataStore.remark = res.data.remark;
      dataStore.sortData = res.data.sortData;
    } catch (error) {
      
    }
  };

  // put -------
  const param_put = ref({
    companyRuleBackStageId: null,
    category: "",
    title_CN: "",
    title_ENG: "",
    reviewrRemark: "",
  });

  const putCompanyRule = async (param = param_put.value) => {
    try {
      const res = await apiPutCompanyRule(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteCompanyRule = async (ID) => {
    try {
      const res = await apiDeleteCompanyRule(ID);
      return res;
    } catch (error) {
      
    }
  };

  // sort -------
  const param_sort = ref({
    category: "",
    sortDataList: [
      // {
      //   backStageId: null,
      //   sort: null,
      // },
    ],
  });

  const putSortCompanyRule = async (param = param_sort.value) => {
    try {
      const res = await apiPutCompanyRuleSort(param);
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
    param_sort,
    upload_standard,

    deleteCompanyRule,
    getCompanyRule,
    intParamGet,
    intParamPost,
    postCompanyRule,
    putCompanyRule,
    putSortCompanyRule,
  };
});
