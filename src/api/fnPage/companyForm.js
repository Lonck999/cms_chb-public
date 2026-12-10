import axios from "axios";

export const apiPostCompanyForm = (params) => {
  return axios.post("CompanyForm/postCompanyFormBackStageAsync", params);
};

export const apiGetCompanyForm = (params) => {
  return axios.get("CompanyForm/getCompanyFormBackStageAsync", { params });
};

export const apiPutCompanyForm = (params) => {
  return axios.put("CompanyForm/putCompanyFormBackStageAsync", params);
};

export const apiDeleteCompanyForm = (companyFormBackStageId) => {
  return axios.delete("CompanyForm/deleteCompanyFormBackStageAsync", {
    params: { companyFormBackStageId },
  });
};

export const apiPutCompanyFormSort = (params) => {
  return axios.put("CompanyForm/putCompanyFormSortAsync", params);
};
