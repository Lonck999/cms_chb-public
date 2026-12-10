import axios from "axios";

// export const apiPostUnit = (param) => {
//   return axios.post("Unit/postUnitAsync", param);
// };

export const apiGetMenu = () => {
  return axios.get(`/Menu/getNavigationBarAsync`);
};

export const apiGetShareholderStructure = () => {
  return axios.get("/ShareholderStructure/getShareholderStructureAsync");
};

export const apiPostTemporaryTtorage = (param) => {
  return axios.post("/TemporaryTtorage/postTemporaryTtorageAsync", param);
};

export const apiGetTemporaryTtorage = (param) => {
  return axios.get(
    `/TemporaryTtorage/getTemporaryTtorageAsync?BehaviorLogId=${param}`
  );
};

export const apiDeleteTemporaryTtorage = (param) => {
  return axios.delete(`TemporaryTtorage/delTemporaryTtorageAsync?behvaiorLogId=${param}`);
};

export const apiPostFileTemp = (param) => {
  return axios.post("/Common/uploadFileTempAsync", param);
};

export const apiDeleteFileTemp = (param) => {
  return axios.delete(`Common/deleteFileTempAsync?fileName=${param.fileName}&pathNumber=${param.pathNumber}`);
};

export const apiPostValueCalculate = (param) => {
  return axios.post(`/Common/postValueCalculateAsync?value=${param.value}`);
};