import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostCompanyForm,
  apiDeleteCompanyForm,
  apiGetCompanyForm,
  apiPutCompanyForm,
  apiPutCompanyFormSort,
} from "@/api/FnPage/companyForm.js";
import { useFileStore } from "@/stores/File";

export const useCompanyFormStore = defineStore("useCompanyFormStore", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  // general -------
  const upload_standard = {
    CN: {
      file: {
        primaryKey: null,
        pathNumber: 36,
        tableName: "CompanyFormsBackStage",
        uploadType: "Chinese",
        isSingle: true,
      },
    },
    ENG: {
      file: {
        primaryKey: null,
        pathNumber: 37,
        tableName: "CompanyFormsBackStage",
        uploadType: "English",
        isSingle: true,
      },
    },
  };

  // create -------
  const int_param_post = {
    category: "01",
    link_CN: "",
    link_ENG: "",
    title_CN: "",
    title_ENG: "",
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);
  const postCompanyForm = async (param = param_post.value) => {
    try {
      const res = await apiPostCompanyForm(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    CompanyFormBackStageId: null,
    Category: "",
    Keyword: "",
    IsPage: false,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: false,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });

  const getCompanyForm = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetCompanyForm(param);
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
    companyFormBackStageId: null,
    category: "",
    link_CN: "",
    link_ENG: "",
    title_CN: "",
    title_ENG: "",
    reviewrRemark: "",
  });

  const putCompanyForm = async (param = param_put.value) => {
    try {
      const res = await apiPutCompanyForm(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteCompanyForm = async (ID) => {
    try {
      const res = await apiDeleteCompanyForm(ID);
      return res;
    } catch (error) {
      
    }
  };

  // sort -------
  const param_sort = ref({
    category: "",
    sortDataList: [],
  });

  const putSortCompanyForm = async (param = param_sort.value) => {
    try {
      const res = await apiPutCompanyFormSort(param);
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
    param_sort,

    putSortCompanyForm,
    deleteCompanyForm,
    getCompanyForm,
    intParamGet,
    intParamPost,
    postCompanyForm,
    putCompanyForm,
  };
});
