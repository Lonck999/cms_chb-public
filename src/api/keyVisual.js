import axios from "axios";

export const apiPostKeyVisual = (param) => {
  return axios.post(`KeyVisual/postKeyVisualBackStageAsync`, param);
};

export const apiGetKeyVisual = (paramsX) => {
  return axios.get("KeyVisual/getKeyVisualBackStageAsync", { params: paramsX });
};

export const apiDelKeyVisual = (keyVisualBackStageId) => {
  return axios.delete(`KeyVisual/deleteKeyVisualBackStageAsync`, {
    params: { keyVisualBackStageId },
  });
};

export const apiPutKeyVisual = (param) => {
  return axios.put(`KeyVisual/putKeyVisualBackStageAsync`, param);
};

// category -------
export const apiGetKeyVisualCategory = (params) => {
  return axios.get("KeyVisual/getKeyVisualCategoryBackStageAsync", {
    params,
  });
};

export const apiPutKeyVisualCategory = (params) => {
  return axios.put("KeyVisual/putKeyVisualCategoryAsync", params);
};

export const apiPutKeyVisualSort = (params) => {
  return axios.put(`KeyVisual/putKeyVisualSortAsync`, params);
};

// export const apiSortKeyVisual = (param) => {
//   return axios.put(`KeyVisual/putKeyVisualSortAsync`, param);
// };
