import axios from "axios";

export const apiGetSeoMange = (params) => {
  return axios.get("/SeoManage/getSeoManageAsync", { params });
};

export const apiPutSeoMange = (params) => {
  return axios.put("/SeoManage/putSeoManageAsync", params);
};
