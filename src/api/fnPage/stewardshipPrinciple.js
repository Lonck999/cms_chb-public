import axios from "axios";

export const apiPostStewardshipPrinciple = (params) => {
  return axios.post(
    "StewardshipPrinciple/postStewardshipPrincipleBackStageAsync",
    params
  );
};

export const apiGetStewardshipPrinciple = (params) => {
  return axios.get(
    "StewardshipPrinciple/getStewardshipPrincipleBackStageAsync",
    {
      params,
    }
  );
};

export const apiPutStewardshipPrinciple = (params) => {
  return axios.put(
    "StewardshipPrinciple/putStewardshipPrincipleBackStageAsync",
    params
  );
};

export const apiDeleteStewardshipPrinciple = (
  stewardshipPrincipleBackStageId
) => {
  return axios.delete(
    "StewardshipPrinciple/deleteStewardshipPrincipleBackStageAsync",
    {
      params: { stewardshipPrincipleBackStageId },
    }
  );
};

export const apiPutStewardshipPrincipleSort = (params) => {
  return axios.put(
    "StewardshipPrinciple/putStewardshipPrincipleSortAsync",
    params
  );
};

export const apiGetStewardshipPrincipleLink = (params) => {
  return axios.get(
    "StewardshipPrinciple/getStewardshipPrincipleLinkBackStageAsync",
    {
      params,
    }
  );
};

export const apiPutStewardshipPrincipleLink = (params) => {
  return axios.put(
    "StewardshipPrinciple/putStewardshipPrincipleLinkBackStageAsync",
    params
  );
};
