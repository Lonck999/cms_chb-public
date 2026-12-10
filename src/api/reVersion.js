import axios from "axios";

export default {
  reVerBannerCategory(primaryKey) {
    return axios.put(`KeyVisual/putKeyVisualCategoryReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerBanner(primaryKey) {
    return axios.put(`KeyVisual/putKeyVisualReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerCalendar(primaryKey) {
    return axios.put(`Calendar/putCalendarReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerCertification(primaryKey) {
    return axios.put(`Certification/putCertificationReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerCompanyForm(primaryKey) {
    return axios.put(`CompanyForm/putCompanyFormReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerCompanyRule(primaryKey) {
    return axios.put(`CompanyRule/putCompanyRuleReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerCSR(primaryKey) {
    return axios.put(`CSR/putCSRReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerDirectorResolution(primaryKey) {
    return axios.put(
      `DirectorResolution/putDirectorResolutionReturnOnlineVersionAsync`,
      {
        primaryKey,
      }
    );
  },
  reVerDividend(primaryKey) {
    return axios.put(`Dividend/putDividendReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerDividendLink() {
    return axios.put(`Dividend/putDividendLinkReturnOnlineVersionAsync`);
  },
  reVerFinancialAnnual(primaryKey) {
    return axios.put(
      `FinancialAnnual/putFinancialAnnualReturnOnlineVersionAsync`,
      {
        primaryKey,
      }
    );
  },
  reVerFinancialQuarterly(primaryKey) {
    return axios.put(
      `FinancialQuarterly/putFinancialQuarterlyReturnOnlineVersionAsync`,
      {
        primaryKey,
      }
    );
  },
  reVerHomeContent(primaryKey) {
    return axios.put(`HomeContent/putHomeContentReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerInternalControl(primaryKey) {
    return axios.put(
      `InternalControl/putInternalControlReturnOnlineVersionAsync`,
      {
        primaryKey,
      }
    );
  },
  reVerInvestorCall(primaryKey) {
    return axios.put(`InvestorCall/putInvestorCallReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerMonthlyIncome(primaryKey) {
    return axios.put(
      `MonthlyOperatingIncomeStatement/putMonthlyOperatingIncomeStatementReturnOnlineVersionAsync`,
      {
        primaryKey,
      }
    );
  },
  reVerPerformanceEvaluation(primaryKey) {
    return axios.put(
      `PerformanceEvaluation/putPerformanceEvaluationReturnOnlineVersionAsync`,
      {
        primaryKey,
      }
    );
  },
  reVerReport(primaryKey) {
    return axios.put(`Report/putReportReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerShareholder(primaryKey) {
    return axios.put(`Shareholder/putShareholderReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerSocialMedia(primaryKey) {
    return axios.put(`SocialMedia/puSocialMediaReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerStewardshipPrinciple(primaryKey) {
    return axios.put(
      `StewardshipPrinciple/putStewardshipPrincipleReturnOnlineVersionAsync`,
      {
        primaryKey,
      }
    );
  },
  reVerStewardshipPrincipleLink() {
    return axios.put(
      `StewardshipPrinciple/putStewardshipPrincipleLinkReturnOnlineVersionAsync`
    );
  },
  reVerSustainableDevelop(primaryKey) {
    return axios.put(
      `SustainableDevelop/putSustainableDevelopReturnOnlineVersionAsync`,
      { primaryKey }
    );
  },
  reVerUnit(primaryKey) {
    return axios.put(`Unit/putUnitReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerUnitContent(primaryKey) {
    return axios.put(`Unit/putUnitContentReturnOnlineVersionAsync`, {
      primaryKey,
    });
  },
  reVerShareStructure(primaryKey) {
    return axios.put(
      `ShareholderStructure/putShareholderStructureReturnOnlineVersionAsync`,
      {
        primaryKey,
      }
    );
  },
  reSortCertification(params) {
    return axios.put(
      "Certification/putCertificationSortReturnOnlineVersionAsync",
      params
    );
  },
  reSortFinancialQuarterly(params) {
    return axios.put(
      "FinancialQuarterly/putFinancialQuarterlySortReturnOnlineVersionAsync",
      params
    );
  },
  reSortCSR(params) {
    return axios.put("CSR/putCSRSortReturnOnlineVersionAsync", params);
  },
  reSortCompanyRule(params) {
    return axios.put(
      "CompanyRule/putCompanyRuleSortReturnOnlineVersionAsync",
      params
    );
  },
  reSortCompanyForm(params) {
    return axios.put(
      "CompanyForm/putCompanyFormSortReturnOnlineVersionAsync",
      params
    );
  },
  reSortStewardshipPrinciple(params) {
    return axios.put(
      "StewardshipPrinciple/putStewardshipPrincipleSortReturnOnlineVersionAsync",
      params
    );
  },
  reSortUnit(params) {
    return axios.put("Unit/putUnitSortReturnOnlineVersionAsync", params);
  },
  reSortSocialMedia(params) {
    return axios.put(
      "SocialMedia/putSocialMediaSortReturnOnlineVersionAsync",
      params
    );
  },
  reSortBanner(params) {
    return axios.put(
      "KeyVisual/putKeyVisualSortReturnOnlineVersionAsync",
      params
    );
  },
  reCSRType(primaryKey) {
    return axios.put("DropDown/putDropDownReturnOnlineVersionAsync", {
      primaryKey,
    });
  },

  reCategory(primaryKey) {
    return axios.put("DropDown/putDropDownReturnOnlineVersionAsync", {
      primaryKey,
    });
  },
};
