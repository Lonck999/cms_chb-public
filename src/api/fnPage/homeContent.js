import axios from "axios";

export const apiGetHomeContent = () => {
  return axios.get("HomeContent/getHomeContentBackStageAsync");
};

export const apiPutHomeContent = (params) => {
  return axios.put("HomeContent/putHomeContentBackStageAsync", params);
};
