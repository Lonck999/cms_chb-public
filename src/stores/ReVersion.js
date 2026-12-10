import { defineStore } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import apiRe from "@/api/reVersion";

export const useReVersionStore = defineStore("useReVersionStore", () => {
  const reBannerCategory = async (ID) => {
    try {
      const res = await apiRe.reVerBannerCategory(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reBanner = async (ID) => {
    try {
      const res = await apiRe.reVerBanner(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reCalendar = async (ID) => {
    try {
      const res = await apiRe.reVerCalendar(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reCertification = async (ID) => {
    try {
      const res = await apiRe.reVerCertification(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reCompanyForm = async (ID) => {
    try {
      const res = await apiRe.reVerCompanyForm(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reCompanyRule = async (ID) => {
    try {
      const res = await apiRe.reVerCompanyRule(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reCSR = async (ID) => {
    try {
      const res = await apiRe.reVerCSR(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reDirectorResolution = async (ID) => {
    try {
      const res = await apiRe.reVerDirectorResolution(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reDividend = async (ID) => {
    try {
      const res = await apiRe.reVerDividend(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reDividendLink = async () => {
    try {
      const res = await apiRe.reVerDividendLink();
      return res;
    } catch (error) {
      
    }
  };

  const reFinancialAnnual = async (ID) => {
    try {
      const res = await apiRe.reVerFinancialAnnual(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reFinancialQuarterly = async (ID) => {
    try {
      const res = await apiRe.reVerFinancialQuarterly(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reHomeContent = async (ID) => {
    try {
      const res = await apiRe.reVerHomeContent(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reInternalControl = async (ID) => {
    try {
      const res = await apiRe.reVerInternalControl(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reInvestorCall = async (ID) => {
    try {
      const res = await apiRe.reVerInvestorCall(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reMonthlyIncome = async (ID) => {
    try {
      const res = await apiRe.reVerMonthlyIncome(ID);
      return res;
    } catch (error) {
      
    }
  };

  const rePerformanceEvaluation = async (ID) => {
    try {
      const res = await apiRe.reVerPerformanceEvaluation(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reReport = async (ID) => {
    try {
      const res = await apiRe.reVerReport(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reShareholder = async (ID) => {
    try {
      const res = await apiRe.reVerShareholder(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reSocialMedia = async (ID) => {
    try {
      const res = await apiRe.reVerShareholder(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reStewardshipPrinciple = async (ID) => {
    try {
      const res = await apiRe.reVerStewardshipPrinciple(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reStewardshipPrincipleLink = async () => {
    try {
      const res = await apiRe.reVerStewardshipPrincipleLink();
      return res;
    } catch (error) {
      
    }
  };

  const reSustainableDevelop = async (ID) => {
    try {
      const res = await apiRe.reVerSustainableDevelop(ID);
      return res;
    } catch (error) {
      
    }
  };
  const reUnit = async (ID) => {
    try {
      const res = await apiRe.reVerUnit(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reUnitContent = async (ID) => {
    try {
      const res = await apiRe.reVerUnitContent(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reShareStructure = async (ID) => {
    try {
      const res = await apiRe.reVerShareStructure(ID);
      return res;
    } catch (error) {
      
    }
  };

  // sort -------
  const int_param_reSort = {
    filterCriteriaOne: null,
    filterCriteriaTwo: null,
  };

  const { cloned: param_reSort, sync: intParamReSort } =
    useCloned(int_param_reSort);

  const reSortCertification = async (params = param_reSort.value) => {
    try {
      let res;
      if (!!params) res = await apiRe.reSortCertification(params);
      else res = await apiRe.reSortCertification(param_reSort.value);

      return res;
    } catch (error) {
      
    }
  };

  const reSortFinancialQuarterly = async (params = param_reSort.value) => {
    try {
      let res;
      if (!!params) res = await apiRe.reSortFinancialQuarterly(params);
      else res = await apiRe.reSortFinancialQuarterly(param_reSort.value);

      return res;
    } catch (error) {
      
    }
  };

  const reSortCSR = async (params = param_reSort.value) => {
    try {
      let res;
      if (!!params) res = await apiRe.reSortCSR(params);
      else res = await apiRe.reSortCSR(param_reSort.value);

      return res;
    } catch (error) {
      
    }
  };

  const reSortCompanyRule = async (params = param_reSort.value) => {
    try {
      let res;
      if (!!params) res = await apiRe.reSortCompanyRule(params);
      else res = await apiRe.reSortCompanyRule(param_reSort.value);

      return res;
    } catch (error) {
      
    }
  };

  const reSortCompanyForm = async (params = param_reSort.value) => {
    try {
      let res;
      if (!!params) res = await apiRe.reSortCompanyForm(params);
      else res = await apiRe.reSortCompanyForm(param_reSort.value);

      return res;
    } catch (error) {
      
    }
  };

  const reSortStewardshipPrinciple = async (params = param_reSort.value) => {
    try {
      let res;
      if (!!params) res = await apiRe.reSortStewardshipPrinciple(params);
      else res = await apiRe.reSortStewardshipPrinciple(param_reSort.value);

      return res;
    } catch (error) {
      
    }
  };

  const reSortUnit = async (params = param_reSort.value) => {
    try {
      let res;
      if (!!params) res = await apiRe.reSortUnit(params);
      else res = await apiRe.reSortUnit(param_reSort.value);

      return res;
    } catch (error) {
      
    }
  };

  const reSortSocialMedia = async (params = param_reSort.value) => {
    try {
      let res;
      if (!!params) res = await apiRe.reSortSocialMedia(params);
      else res = await apiRe.reSortSocialMedia(param_reSort.value);

      return res;
    } catch (error) {
      
    }
  };

  const reSortBanner = async (params = param_reSort.value) => {
    try {
      let res;
      if (!!params) res = await apiRe.reSortBanner(params);
      else res = await apiRe.reSortBanner(param_reSort.value);

      return res;
    } catch (error) {
      
    }
  };

  const reCSRType = async (ID) => {
    try {
      const res = await apiRe.reCSRType(ID);
      return res;
    } catch (error) {
      
    }
  };

  const reCategory = async (ID) => {
    try {
      const res = await apiRe.reCategory(ID);
      return res;
    } catch (error) {
      
    }
  };

  return {
    reBanner,
    reBannerCategory,
    reCalendar,
    reCertification,
    reCompanyForm,
    reCompanyRule,
    reCSR,
    reDirectorResolution,
    reDividend,
    reFinancialAnnual,
    reFinancialQuarterly,
    reHomeContent,
    reInternalControl,
    reInvestorCall,
    reMonthlyIncome,
    rePerformanceEvaluation,
    reReport,
    reShareholder,
    reShareStructure,
    reSocialMedia,
    reStewardshipPrinciple,
    reStewardshipPrincipleLink,
    reSustainableDevelop,
    reUnit,
    reUnitContent,
    reDividendLink,

    // ---
    param_reSort,

    intParamReSort,
    reSortCertification,
    reSortFinancialQuarterly,
    reSortCSR,
    reSortCompanyRule,
    reSortCompanyForm,
    reSortStewardshipPrinciple,
    reSortUnit,
    reSortSocialMedia,
    reSortBanner,

    // category -------
    reCSRType,
    reCategory,
  };
});
