import axios from "axios";

export const apiPostInvestorCall = (params) => {
  return axios.post("InvestorCall/postInvestorCallBackStageAsync", params);
};

export const apiGetInvestorCall = (params) => {
  return axios.get("InvestorCall/getInvestorCallBackStageAsync", { params });
};

export const apiPutInvestorCall = (params) => {
  return axios.put("InvestorCall/putInvestorCallBackStageAsync", params);
};

export const apiDeleteInvestorCall = (investorCallBackStageId) => {
  return axios.delete("InvestorCall/deleteInvestorCallBackStageAsync", {
    params: { investorCallBackStageId },
  });
};
