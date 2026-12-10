import axios from "axios";

export const apiPostCategory = (params) => {
  return axios.post("DropDown/postDropDownAsync", params);
};

export const apiGetCategory = (params) => {
  return axios.get("DropDown/getDropDownBackStageAsync", { params });
};

export const apiGetCategoryDetail = (params) => {
  return axios.get("DropDown/getDropDownBackStageAsync", { params });
};

export const apiGetFrontCategory = (params) => {
  return axios.get("DropDown/getDropDownAsync", { params });
};

export const apiPutCategory = (params) => {
  return axios.put("DropDown/putDropDownAsync", params);
};

export const apiDeleteCategory = (data) => {
  return axios.delete("DropDown/delDropDownAsync", { data });
};
