import axios from "axios";

// 審核設定用
export const apiGetReview = (params) => {
  return axios.get(`Review/getReadReviewAsync`, { params: params });
};

export const apiGetSubmitReview = (params) => {
  return axios.get(`SubmitReview/getSubmitReviewDataAsync`, { params });
};

export const apiPostReviewVisual = (params) => {
  return axios.post(`Review/postReviewKeyVisualAsync`, params);
};

export const apiPostReviewUnitContent = (params) => {
  return axios.post(`Review/postReviewUnitContentAsync`, params);
};

export const apiPostReviewUnit = (params) => {
  return axios.post(`Review/postReviewUnitAsync`, params);
};

export const apiPostReviewBanner = (params) => {
  return axios.post(`Review/postReviewKeyVisualCategoryAsync`, params);
};

export const apiPostReviewCalendar = (params) => {
  return axios.post(`Review/postReviewCalendarAsync`, params);
};

export const apiPostReviewMonthlyIncome = (params) => {
  return axios.post(
    `Review/postReviewMonthlyOperatingIncomeStatementAsync`,
    params
  );
};

export const apiPostReviewDividend = (params) => {
  return axios.post(`Review/postReviewDividendAsync`, params);
};

export const apiPostReviewDividendLink = (params) => {
  return axios.post(`Review/postReviewDividendLinkAsync`, params);
};

export const apiPostReviewSocialMedia = (params) => {
  return axios.post(`Review/postReviewSocialMediaAsync`, params);
};

export const apiPostReviewCompanyForm = (params) => {
  return axios.post(`Review/postReviewCompanyFormAsync`, params);
};

export const apiPostReviewFinancialQuarterly = (params) => {
  return axios.post(`Review/postReviewFinancialQuarterlyAsync`, params);
};

export const apiPostReviewCertification = (params) => {
  return axios.post(`Review/postReviewCertificationAsync`, params);
};

export const apiPostReviewReport = (params) => {
  return axios.post(`Review/postReviewReportAsync`, params);
};

export const apiPostReviewDirectorResolution = (params) => {
  return axios.post(`Review/postReviewDirectorResolutionAsync`, params);
};

export const apiPostReviewCompanyRuleList = (params) => {
  return axios.post(`Review/postReviewCompanyRuleListAsync`, params);
};

export const apiPostReviewFinancialAnnual = (params) => {
  return axios.post(`Review/postReviewFinancialAnnualAsync`, params);
};

export const apiPostReviewPerformanceEvaluation = (params) => {
  return axios.post(`Review/postReviewPerformanceEvaluationAsync`, params);
};

export const apiPostReviewCSR = (params) => {
  return axios.post(`Review/postReviewCSRAsync`, params);
};

export const apiPostReviewInternalControl = (params) => {
  return axios.post(`Review/postReviewInternalControlAsync`, params);
};

export const apiPostReviewStewardshipPrinciple = (params) => {
  return axios.post(`Review/postReviewStewardshipPrincipleAsync`, params);
};

export const apiPostReviewStewardshipPrincipleLink = (params) => {
  return axios.post(`Review/postReviewStewardshipPrincipleLinkAsync`, params);
};

export const apiPostReviewHomeContent = (params) => {
  return axios.post(`Review/postReviewHomeContentAsync`, params);
};

export const apiPostSustainableDevelop = (params) => {
  return axios.post(`Review/postReviewSustainableDevelopAsync`, params);
};

export const apiPostInvestorCall = (params) => {
  return axios.post(`Review/postReviewInvestorCallAsync`, params);
};

export const apiPostReviewShareholder = (params) => {
  return axios.post(`Review/postReviewShareholderAsync`, params);
};

export const apiPostReviewShareStructure = (params) => {
  return axios.post(`Review/postReviewShareholderStructureAsync`, params);
};

export const apiPostReviewArchive = (params) => {
  return axios.post(`Review/postReviewArchiveCenterAsync`, params);
};

// -------
export const apiPostReviewDropdown = (params) => {
  return axios.post("Review/postReviewDropDownAsync", params);
};
