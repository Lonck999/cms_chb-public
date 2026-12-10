import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostShareholder,
  apiGetShareholder,
  apiPutShareholder,
  apiDeleteShareholder,
} from "@/api/FnPage/shareholder";
import { useFileStore } from "@/stores/File";

export const useShareholderStore = defineStore("useShareholderStore", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  // create -------
  const int_param_post = {
    year: 0,
    date: "",
    time: null,
    lastTransferDate: "",
    isDirectorReelection: null,
    // 會場
    venue_CN: "",
    venue_ENG: "",
    location_CN: "",
    location_ENG: "",
    votingMethod_CN: "",
    votingMethod_ENG: "",
    meetingLink: "",
    meetingLinkTitle_CN: "",
    meetingLinkTitle_ENG: "",
    shareholderNameType: "01",
    shareholderLinksBackStage: [
      {
        link_CN: "",
        link_ENG: "",
        linkTitle_CN: "",
        linkTitle_ENG: "",
        sort: 1,
      },
    ],
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);
  const postShareholder = async (param = param_post.value) => {
    try {
      const res = await apiPostShareholder(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    ShareholderBackStageId: null,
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

  const getShareholder = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetShareholder(param);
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
    shareholderBackStageId: null,
    year: 0,
    date: "",
    time: null,
    lastTransferDate: "",
    isDirectorReelection: null,
    // 會場
    venue_CN: "",
    venue_ENG: "",
    location_CN: "",
    location_ENG: "",
    votingMethod_CN: "",
    votingMethod_ENG: "",
    meetingLink: "",
    meetingLinkTitle_CN: "",
    meetingLinkTitle_ENG: "",
    shareholderNameType: "",
    shareholderLinksBackStage: [
      {
        link_CN: "",
        link_ENG: "",
        linkTitle_CN: "",
        linkTitle_ENG: "",
        sort: 1,
      },
    ],
  });

  const putShareholder = async (param = param_put.value) => {
    try {
      const res = await apiPutShareholder(param);
      primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteShareholder = async (ID) => {
    try {
      const res = await apiDeleteShareholder(ID);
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
    deleteShareholder,
    getShareholder,
    intParamGet,
    intParamPost,
    postShareholder,
    putShareholder,
  };
});
