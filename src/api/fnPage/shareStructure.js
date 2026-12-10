import axios from "axios";

export const apiGetShareStructure = () => {
  return axios.get(
    "ShareholderStructure/getShareholderStructureBackStageAsync"
  );
};

export const apiPutShareStructure = (params) => {
  return axios.put(
    "ShareholderStructure/putShareholderStructureBackStageAsync",
    params
  );
};
