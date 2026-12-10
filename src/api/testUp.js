import axios from "axios";

export const apiPostTestUp = (params) => {
  return axios.post("/Common/TestFTP", params);
};
