import axios from "axios";

export const apiPostDirectorResolution = (params) => {
  return axios.post(
    "DirectorResolution/postDirectorResolutionBackStageAsync",
    params
  );
};

export const apiGetDirectorResolution = (params) => {
  return axios.get("DirectorResolution/getDirectorResolutionBackStageAsync", {
    params,
  });
};

export const apiPutDirectorResolution = (params) => {
  return axios.put(
    "DirectorResolution/putDirectorResolutionBackStageAsync",
    params
  );
};

export const apiDeleteDirectorResolution = (directorResolutionBackStageId) => {
  return axios.delete(
    "DirectorResolution/deleteDirectorResolutionBackStageAsync",
    {
      params: { directorResolutionBackStageId },
    }
  );
};
