import axios from "axios";

export const apiPostDirectorAndAccountant = (params) => {
  return axios.post(
    "DirectorAndAccountant/postDirectorAndAccountantBackStageAsync",
    params
  );
};

export const apiGetDirectorAndAccountant = (params) => {
  return axios.get(
    "DirectorAndAccountant/getDirectorAndAccountantBackStageAsync",
    {
      params,
    }
  );
};

export const apiPutDirectorAndAccountant = (params) => {
  return axios.put(
    "DirectorAndAccountant/putDirectorAndAccountantBackStageAsync",
    params
  );
};

export const apiDeleteDirectorAndAccountant = (
  directorAndAccountantBackStageId
) => {
  return axios.delete(
    "DirectorAndAccountant/deleteDirectorAndAccountantBackStageAsync",
    {
      params: { directorAndAccountantBackStageId },
    }
  );
};
