import axios from "axios";

export const apiPostCertification = (params) => {
  return axios.post("Certification/postCertificationBackStageAsync", params);
};

export const apiGetCertification = (params) => {
  return axios.get("Certification/getCertificationBackStageAsync", { params });
};

export const apiPutCertification = (params) => {
  return axios.put("Certification/putCertificationBackStageAsync", params);
};

export const apiDeleteCertification = (certificationBackStageId) => {
  return axios.delete("Certification/deleteCertificationBackStageAsync", {
    params: { certificationBackStageId },
  });
};

export const apiPutCertificationSort = (params) => {
  return axios.put("Certification/putCertificationSortAsync", params);
};
