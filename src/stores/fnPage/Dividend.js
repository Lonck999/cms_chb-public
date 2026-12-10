import { defineStore } from "pinia";
import { ref } from "vue";
import {
  apiPostDividend,
  apiGetDividend,
  apiPutDividend,
  apiDeleteDividend,
} from "@/api/FnPage/Dividend.js";
import { useCloned } from "@vueuse/core";

export const useDividendStore = defineStore("useDividendStore", () => {
  // create -------
  const int_param_post = {
    year: null,
    exDividendDate: "", // 除息日
    exRightDate: "", // 除權日
    releaseDate: "", // 發放日
    listingDate: "", // 上市日
    cashDividend: 0,
    stockDividend: 0,
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postDividend = async (param = param_post.value) => {
    try {
      const res = await apiPostDividend(param);
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    DividendBackStageId: null,
    Year: null,
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: false,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);

  const data_get = ref({ status: true });
  const getDividend = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetDividend(param);
      dataStore.info = res.data.info;
      dataStore.infos = res.data.infos;
      dataStore.totalCount = res.data.totalCount;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
      dataStore.remark = res.data.remark;
      dataStore.linkData = res.data.linkData;
    } catch (error) {
      
    }
  };

  // put -------
  const param_put = ref({
    dividendBackStageId: null,
    year: null,
    exDividendDate: "", // 除息日
    exRightDate: "", // 除權日
    releaseDate: "", // 發放日
    listingDate: "", // 上市日
    cashDividend: null,
    stockDividend: null,
    reviewrRemark: "",
  });

  const putDividend = async (param = param_put.value) => {
    try {
      const res = await apiPutDividend(param);
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteDividend = async (ID) => {
    try {
      const res = await apiDeleteDividend(ID);
      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    param_get,
    param_post,
    param_put,
    deleteDividend,
    getDividend,
    intParamGet,
    intParamPost,
    postDividend,
    putDividend,
  };
});
