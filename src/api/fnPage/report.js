import axios from "axios";

export const apiPostReport = (params) => {
  return axios.post("Report/postReportBackStageAsync", params);
};

export const apiGetReport = (params) => {
  return axios.get("Report/getReportBackStageAsync", { params });
};

export const apiPutReport = (params) => {
  return axios.put("Report/putReportBackStageAsync", params);
};

export const apiDeleteReport = (reportBackStageId) => {
  return axios.delete("Report/deleteReportBackStageAsync", {
    params: { reportBackStageId },
  });
};
