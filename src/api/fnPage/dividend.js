import axios from "axios";

export const apiPostDividend = (params) => {
  return axios.post("Dividend/postDividendBackStageAsync", params);
};

export const apiGetDividend = (params) => {
  return axios.get("Dividend/getDividendBackStageAsync", { params });
};

export const apiPutDividend = (params) => {
  return axios.put("Dividend/putDividendBackStageAsync", params);
};

export const apiDeleteDividend = (dividendBackStageId) => {
  return axios.delete("Dividend/deleteDividendBackStageAsync", {
    params: { dividendBackStageId },
  });
};

export const apiGetDividendLink = () => {
  return axios.get("Dividend/getDividendLinkBackStageAsync");
};

export const apiPutDividendLink = (params) => {
  return axios.put("Dividend/putDividendLinkBackStageAsync", params);
};
