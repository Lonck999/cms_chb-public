import axios from "axios";

export const apiPostCompanyRule = (params) => {
  return axios.post("CompanyRule/postCompanyRuleBackStageAsync", params);
};

export const apiGetCompanyRule = (params) => {
  return axios.get("CompanyRule/getCompanyRuleBackStageAsync", {
    params,
  });
};

export const apiPutCompanyRule = (params) => {
  return axios.put("CompanyRule/putCompanyRuleBackStageAsync", params);
};

export const apiDeleteCompanyRule = (companyRuleBackStageId) => {
  return axios.delete("CompanyRule/deleteCompanyRuleBackStageAsync", {
    params: { companyRuleBackStageId },
  });
};

export const apiPutCompanyRuleSort = (params) => {
  return axios.put("CompanyRule/putCompanyRuleSortAsync", params);
};
