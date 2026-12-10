import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostInternalControl,
  apiGetInternalControl,
  apiPutInternalControl,
  apiDeleteInternalControl,
} from "@/api/FnPage/internalControl";
import { useFileStore } from "@/stores/File";

export const useInternalControl = defineStore("useInternalControl", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  // general -------
  const upload_standard = {
    CN: {
      file: {
        primaryKey: null,
        pathNumber: 62,
        tableName: "InternalControlsBackStage",
        uploadType: "Chinese",
        isSingle: true,
      },
    },
    ENG: {
      file: {
        primaryKey: null,
        pathNumber: 63,
        tableName: "InternalControlsBackStage",
        uploadType: "English",
        isSingle: true,
      },
    },
  };

  // create -------
  const int_param_post = {
    year: null,
    title_CN: "",
    title_ENG: "",
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);
  const postInternalControl = async (param = param_post.value) => {
    try {
      const res = await apiPostInternalControl(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    InternalControlBackStageId: null,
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

  const getInternalControl = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetInternalControl(param);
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
    internalControlBackStageId: null,
    year: null,
    title_CN: "",
    title_ENG: "",
    reviewrRemark: "",
  });

  const putInternalControl = async (param = param_put.value) => {
    try {
      const res = await apiPutInternalControl(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteInternalControl = async (ID) => {
    try {
      const res = await apiDeleteInternalControl(ID);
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
    deleteInternalControl,
    getInternalControl,
    intParamGet,
    intParamPost,
    postInternalControl,
    putInternalControl,
  };
});
