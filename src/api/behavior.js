import axios from "axios";

export const apiGetBehavior = (params) => {
  return axios.get("Common/getBehaviorLogExcelAsync", {
    params,
    headers: { Accept: "application/xlsx" },
    responseType: "arraybuffer",
    // responseType: "blob",
  });
};

export const apiGetBehaviorType = () => {
  return axios.get("Common/dropDownBehaviorLogTableNameAsync");
};
