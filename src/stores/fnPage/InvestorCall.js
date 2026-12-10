import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostInvestorCall,
  apiGetInvestorCall,
  apiPutInvestorCall,
  apiDeleteInvestorCall,
} from "@/api/FnPage/investorCall";
import { useFileStore } from "@/stores/File";
export const useInvestorCallStore = defineStore("useInvestorCallStore", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  // create -------
  const int_param_post = {
    year: null,
    season: null,
    date: "",
    title_CN: "",
    place_CN: "",
    linkTitle_CN: "",
    link_CN: "",
    title_ENG: "",
    place_ENG: "",
    linkTitle_ENG: "",
    link_ENG: "",
    investorTitleLink: "",
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);
  const postInvestorCall = async (param = param_post.value) => {
    try {
      const res = await apiPostInvestorCall(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    InvestorCallBackStageId: null,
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

  const getInvestorCall = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetInvestorCall(param);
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
    investorCallBackStageId: null,
    year: null,
    season: null,
    date: "",
    title_CN: "",
    place_CN: "",
    linkTitle_CN: "",
    link_CN: "",
    title_ENG: "",
    place_ENG: "",
    linkTitle_ENG: "",
    link_ENG: "",
    reviewrRemark: "",
    investorTitleLink: "",
  });

  const putInvestorCall = async (param = param_put.value) => {
    try {
      const res = await apiPutInvestorCall(param);
      primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteInvestorCall = async (ID) => {
    try {
      const res = await apiDeleteInvestorCall(ID);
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
    deleteInvestorCall,
    getInvestorCall,
    intParamGet,
    intParamPost,
    postInvestorCall,
    putInvestorCall,
  };
});
