import axios from "axios";

export const apiPostCSR = (params) => {
  return axios.post("CSR/postCSRBackStageAsync", params);
};

export const apiGetCSR = (params) => {
  return axios.get("CSR/getCSRBackStageAsync", { params });
};

export const apiPutCSR = (params) => {
  return axios.put("CSR/putCSRBackStageAsync", params);
};

export const apiDeleteCSR = (CSRBackStageId) => {
  return axios.delete("CSR/deleteCSRBackStageAsync", {
    params: { CSRBackStageId },
  });
};

export const apiPutCSRSort = (params) => {
  return axios.put("CSR/putCSRSortAsync", params);
};
