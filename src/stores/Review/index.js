import { defineStore } from "pinia";
import { ref } from "vue";
import { apiReviewIndex } from "@/api";
import { useCloned } from "@vueuse/core";

export const useReviewData = defineStore("useReviewData", () => {
  const int_param_get = {
    TableName: "",
    BehaviorType: "",
    ReviewStatus: "",
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: true,
  };

  const { cloned: param_get, sync: intParamGetReviewData } =
    useCloned(int_param_get);

  const data_get = ref({});
  const getReview = async (dataStore = data_get.value) => {
    try {
      const { data } = await apiReviewIndex.apiGetReview(param_get.value);

      dataStore.infos = data.infos;
      dataStore.totalCount = data.totalCount;
      dataStore.status = data.status;
      dataStore.errorMessage = data.errorMessage;
      dataStore.infos.forEach((e) => (e.check = false));
    } catch (error) {
      
    }
  };

  const getSubmitReview = async (dataStore = data_get.value) => {
    try {
      const { data } = await apiReviewIndex.apiGetSubmitReview(param_get.value);

      dataStore.infos = data.infos;
      dataStore.totalCount = data.totalCount;
      dataStore.status = data.status;
      dataStore.errorMessage = data.errorMessage;
      dataStore.infos.forEach((e) => (e.check = false));
    } catch (error) {
      
    }
  };

  // ----------------------------------------
  const int_param_postReview = {
    reviewList: [
      {
        reviewBackStageId: null,
        isSuccessReview: "",
        reviewrRemark: "",
        isSortReview: false,
      },
    ],
  };

  const { cloned: param_postReview, sync: intParamPostReview } =
    useCloned(int_param_postReview);

  // banner -------
  const postReviewVisual = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewVisual(param);
      return res;
    } catch (error) {
      
    }
  };

  // banner category -------
  const postReviewBanner = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewBanner(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewUnitContent = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewUnitContent(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewUnit = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewUnit(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewCalendar = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewCalendar(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewMonthlyIncome = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewMonthlyIncome(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewDividend = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewDividend(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewDividendLink = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewDividendLink(param);
      return res;
      return res;
    } catch (error) {
      
    }
  };

  const postReviewSocialMedia = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewSocialMedia(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewCompanyForm = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewCompanyForm(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewFinancialQuarterly = async (
    param = param_postReview.value
  ) => {
    try {
      const res = await apiReviewIndex.apiPostReviewFinancialQuarterly(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewCertification = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewCertification(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewReport = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewReport(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewDirectorResolution = async (
    param = param_postReview.value
  ) => {
    try {
      const res = await apiReviewIndex.apiPostReviewDirectorResolution(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewCompanyRule = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewCompanyRuleList(param);
      return res;
      return res;
    } catch (error) {
      
    }
  };

  const postReviewFinancialAnnual = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewFinancialAnnual(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewPerformanceEvaluation = async (
    param = param_postReview.value
  ) => {
    try {
      const res = await apiReviewIndex.apiPostReviewPerformanceEvaluation(
        param
      );
      return res;
    } catch (error) {
      
    }
  };
  const postReviewCSR = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewCSR(param);
      return res;
    } catch (error) {
      
    }
  };
  const postReviewInternalControl = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewInternalControl(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewStewardshipPrinciple = async (
    param = param_postReview.value
  ) => {
    try {
      const res = await apiReviewIndex.apiPostReviewStewardshipPrinciple(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewStewardshipPrincipleLink = async (
    param = param_postReview.value
  ) => {
    try {
      const res = await apiReviewIndex.apiPostReviewStewardshipPrincipleLink(
        param
      );
      return res;
    } catch (error) {
      
    }
  };

  const postReviewHomeContent = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewHomeContent(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewSustainableDevelop = async (
    param = param_postReview.value
  ) => {
    try {
      const res = await apiReviewIndex.apiPostSustainableDevelop(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewInvestorCall = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostInvestorCall(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewShareholder = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewShareholder(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewShareStructure = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewShareStructure(param);
      return res;
    } catch (error) {
      
    }
  };

  const postReviewArchive = async (param = param_postReview.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewArchive(param);
      return res;
    } catch (error) {
      
    }
  };

  // -------
  const int_param_postReviewDropdown = {
    dropDowns: [
      {
        reviewDropDownId: 0,
        isSuccessReview: "",
        reviewrRemark: "",
      },
    ],
    parameterType: "",
  };

  const { cloned: param_postReviewDropdown, sync: intParamPostReviewDropdown } =
    useCloned(int_param_postReviewDropdown);

  const postReviewDropdown = async (param = param_postReviewDropdown.value) => {
    try {
      const res = await apiReviewIndex.apiPostReviewDropdown(param);
      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    param_get,
    param_postReview,
    param_postReviewDropdown,

    getReview,
    getSubmitReview,
    intParamGetReviewData,
    intParamPostReview,
    intParamPostReviewDropdown,
    postReviewArchive,
    postReviewBanner,
    postReviewCalendar,
    postReviewCertification,
    postReviewCompanyForm,
    postReviewCompanyRule,
    postReviewCSR,
    postReviewDirectorResolution,
    postReviewDividend,
    postReviewDividendLink,
    postReviewDropdown,
    postReviewFinancialAnnual,
    postReviewFinancialQuarterly,
    postReviewHomeContent,
    postReviewInternalControl,
    postReviewInvestorCall,
    postReviewMonthlyIncome,
    postReviewPerformanceEvaluation,
    postReviewReport,
    postReviewShareholder,
    postReviewShareStructure,
    postReviewSocialMedia,
    postReviewStewardshipPrinciple,
    postReviewStewardshipPrincipleLink,
    postReviewSustainableDevelop,
    postReviewUnit,
    postReviewUnitContent,
    postReviewVisual,
  };
});
