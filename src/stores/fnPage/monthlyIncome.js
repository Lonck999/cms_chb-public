import { defineStore } from "pinia";
import { ref } from "vue";
import {
  apiPostMonthlyIncome,
  apiGetMonthlyIncome,
  apiPutMonthlyIncome,
  apiDeleteMonthlyIncome,
} from "@/api/FnPage/monthlyIncome.js";
import { useCloned } from "@vueuse/core";

export const useMonthlyIncome = defineStore("useMonthlyIncome", () => {
  // create -------
  const int_param_post = {
    year: null,
    month: null,

    operatingIncome: null,
    netProfitBeforeTax: null,
    epsBeforeTax: null,
    accumulationOperatingIncome: null,
    accumulationNetProfitBeforeTax: null,
    accumulationEPSBeforeTax: null,

    operatingIncome_show: "",
    netProfitBeforeTax_show: "",
    epsBeforeTax_show: "",
    accumulationOperatingIncome_show: "",
    accumulationNetProfitBeforeTax_show: "",
    accumulationEPSBeforeTax_show: "",
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postMonthlyIncome = async (param = param_post.value) => {
    try {
      const res = await apiPostMonthlyIncome(param);
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    MonthlyOperatingIncomeStatementBackStageId: null,
    Year: null,
    Month: null,
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: false,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);

  const data_get = ref({ status: true });
  const getMonthlyIncome = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetMonthlyIncome(param);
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
    monthlyOperatingIncomeStatementBackStageId: null,
    year: null,
    month: null,

    operatingIncome: null,
    netProfitBeforeTax: null,
    epsBeforeTax: null,
    accumulationOperatingIncome: null,
    accumulationNetProfitBeforeTax: null,
    accumulationEPSBeforeTax: null,

    operatingIncome_show: "",
    netProfitBeforeTax_show: "",
    epsBeforeTax_show: "",
    accumulationOperatingIncome_show: "",
    accumulationNetProfitBeforeTax_show: "",
    accumulationEPSBeforeTax_show: "",

    reviewrRemark: "",
  });

  const putMonthlyIncome = async (param = param_put.value) => {
    try {
      const res = await apiPutMonthlyIncome(param);
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteMonthlyIncome = async (ID) => {
    try {
      const res = await apiDeleteMonthlyIncome(ID);
      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    param_get,
    param_post,
    param_put,
    deleteMonthlyIncome,
    getMonthlyIncome,
    intParamGet,
    intParamPost,
    postMonthlyIncome,
    putMonthlyIncome,
  };
});
