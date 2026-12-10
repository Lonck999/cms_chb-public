import axios from "axios";

export const apiPostFileUpload = (params) => {
  return axios.post("Common/postForUploadFileAsync", params);
};

export const apiPostFileDelete = (params) => {
  return axios.post("Common/postDeleteFileAsync", params);
};

export const apiPutFileUpdate = (params) => {
  return axios.put("Common/putUpdateFileAsync", params);
};
