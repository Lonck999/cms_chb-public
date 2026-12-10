import axios from "axios";

export const apiPostInternalControl = (params) => {
  return axios.post(
    "InternalControl/postInternalControlBackStageAsync",
    params
  );
};

export const apiGetInternalControl = (params) => {
  return axios.get("InternalControl/getInternalControlBackStageAsync", {
    params,
  });
};

export const apiPutInternalControl = (params) => {
  return axios.put("InternalControl/putInternalControlBackStageAsync", params);
};

export const apiDeleteInternalControl = (internalControlBackStageId) => {
  return axios.delete("InternalControl/deleteInternalControlBackStageAsync", {
    params: { internalControlBackStageId },
  });
};
