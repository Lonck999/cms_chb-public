import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostCertification,
  apiGetCertification,
  apiPutCertification,
  apiDeleteCertification,
  apiPutCertificationSort,
} from "@/api/FnPage/certification.js";
import { useFileStore } from "@/stores/File";

export const useCertification = defineStore("useCertification", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  // general -------
  const upload_standard = {
    CN: {
      file: {
        primaryKey: null,
        pathNumber: 46,
        tableName: "CertificationsBackStage",
        uploadType: "Chinese",
        isSingle: true,
      },
    },
    ENG: {
      file: {
        primaryKey: null,
        pathNumber: 47,
        tableName: "CertificationsBackStage",
        uploadType: "English",
        isSingle: true,
      },
    },
  };

  // create -------
  const int_param_post = {
    title_CN: "",
    subTitle_CN: "",
    title_ENG: "",
    subTitle_ENG: "",
  };
  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);
  const postCertification = async (param = param_post.value) => {
    try {
      const res = await apiPostCertification(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    CertificationBackStageId: null,
    Keyword: "",
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: false,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });

  const getCertification = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetCertification(param);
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
    certificationBackStageId: null,
    title_CN: "",
    subTitle_CN: "",
    title_ENG: "",
    subTitle_ENG: "",
    reviewrRemark: "",
  });

  const putCertification = async (param = param_put.value) => {
    try {
      const res = await apiPutCertification(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteCertification = async (ID) => {
    try {
      const res = await apiDeleteCertification(ID);
      return res;
    } catch (error) {
      
    }
  };

  // sort -------
  const param_sort = ref({
    sortDataList: [
      // {
      //   backStageId: null,
      //   sort: null,
      // },
    ],
  });

  const putSortCertification = async (param = param_sort.value) => {
    try {
      const res = await apiPutCertificationSort(param);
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
    primaryKey,
    upload_standard,
    param_sort,

    putSortCertification,
    deleteCertification,
    getCertification,
    intParamGet,
    intParamPost,
    postCertification,
    putCertification,
  };
});
