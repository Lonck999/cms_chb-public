import axios from "axios";

export const apiPostSustainableDevelop = (params) => {
  return axios.post(
    "SustainableDevelop/postSustainableDevelopBackStageAsync",
    params
  );
};

export const apiGetSustainableDevelop = (params) => {
  return axios.get("SustainableDevelop/getSustainableDevelopBackStageAsync", {
    params,
  });
};

export const apiPutSustainableDevelop = (params) => {
  return axios.put(
    "SustainableDevelop/putSustainableDevelopBackStageAsync",
    params
  );
};

export const apiDeleteSustainableDevelop = (sustainableDevelopBackStageId) => {
  return axios.delete(
    "SustainableDevelop/deleteSustainableDevelopBackStageAsync",
    {
      params: { sustainableDevelopBackStageId },
    }
  );
};

// export const apiPutSustainableDevelopSort = (IDArray) => {
//   return axios.put("SustainableDevelop/putSustainableDevelopSortAsync", {
//     companyFormBackStageIds: IDArray,
//   });
// };
