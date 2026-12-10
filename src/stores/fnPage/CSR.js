import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostCSR,
  apiGetCSR,
  apiPutCSR,
  apiDeleteCSR,
  apiPutCSRSort,
} from "@/api/FnPage/csr";
import { useFileStore } from "@/stores/File";

export const useCSRStore = defineStore("useCSRStore", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  // general -------
  const upload_standard = {
    primaryKey: null,
    pathNumber: 40,
    tableName: "SustainabilityPerformancesBackStage",
    uploadType: "Image",
    isSingle: true,
  };

  // create -------
  const int_param_post = {
    year: null,
    month: null,
    category: "01",
    title_CN: "",
    title_ENG: "",
  };
  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postCSR = async (param = param_post.value) => {
    try {
      const res = await apiPostCSR(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    CSRBackStageId: null,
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

  const getCSR = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetCSR(param);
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
    csrBackStageId: null,
    year: null,
    month: null,
    category: "",
    title_CN: "",
    title_ENG: "",
    reviewrRemark: "",
  });

  const putCSR = async (param = param_put.value) => {
    try {
      const res = await apiPutCSR(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteCSR = async (ID) => {
    try {
      const res = await apiDeleteCSR(ID);
      return res;
    } catch (error) {
      
    }
  };

  // sort -------
  const param_sort = ref({
    year: null,
    category: "",
    sortDataList: [],
  });

  const putSortCSR = async (param = param_sort.value) => {
    try {
      const res = await apiPutCSRSort(param);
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

    deleteCSR,
    getCSR,
    intParamGet,
    intParamPost,
    postCSR,
    putCSR,
    putSortCSR,
  };
});
