import axios from "axios";

export const apiPostShareholder = (params) => {
  return axios.post("Shareholder/postShareholderBackStageAsync", params);
};

export const apiGetShareholder = (params) => {
  return axios.get("Shareholder/getShareholderBackStageAsync", { params });
};

export const apiPutShareholder = (params) => {
  return axios.put("Shareholder/putShareholderBackStageAsync", params);
};

export const apiDeleteShareholder = (shareholderBackStageId) => {
  return axios.delete("Shareholder/deleteShareholderBackStageAsync", {
    params: { shareholderBackStageId },
  });
};
