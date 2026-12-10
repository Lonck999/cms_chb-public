import axios from "axios";

export const apiPostArchive = (params) => {
  return axios.post("ArchiveCenter/postArchiveCenterAsync", params);
};

export const apiGetArchive = (params) => {
  return axios.get("ArchiveCenter/getArchiveCenterAsync", { params });
};

export const apiPutArchive = (params) => {
  return axios.put("ArchiveCenter/putArchiveCenterAsync", params);
};

export const apiDeleteArchive = (archiveCenterId) => {
  return axios.delete("ArchiveCenter/delArchiveCenterAsync", {
    params: { archiveCenterId },
  });
};
