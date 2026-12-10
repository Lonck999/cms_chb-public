import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostArchive,
  apiGetArchive,
  apiPutArchive,
  apiDeleteArchive,
} from "@/api/archiveCenter";
import { useFileStore } from "@/stores/File";

export const useArchiveStore = defineStore("useArchiveStore", () => {
  // create -------
  const int_param_post = {
    remark: "",
    fileName: "",
    fileBase64String: "",
  };
  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postArchive = async (param = param_post.value) => {
    try {
      const res = await apiPostArchive(param);
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    ArchiveCenterId: null,
    Keyword: "",
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "submitReviewDate",
    IsDesc: true,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });

  const getArchive = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetArchive(param);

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
    // remark: "",
    // fileName: "",
    // fileBase64String: "",
    // archiveCenterId: null,
    archiveCenterId: null,
    fileId: null,
    fileName: "",
    filePath: "",
    fileType: "",
    remark: "",
    fileBase64String: "",
  });

  const putArchive = async (param = param_put.value) => {
    try {
      const res = await apiPutArchive(param);
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteArchive = async (ID) => {
    try {
      const res = await apiDeleteArchive(ID);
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

    deleteArchive,
    getArchive,
    intParamGet,
    intParamPost,
    postArchive,
    putArchive,
  };
});
