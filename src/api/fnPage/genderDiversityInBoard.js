import axios from "axios";


export const apiPostGenderDiversityInBoard = (params) => {
  return axios.post(
    "GenderDiversityInBoard/postGenderDiversityInBoardBackStageAsync",
    params
  );
};

export const apiGetGenderDiversityInBoard = (params) => {
  return axios.get("GenderDiversityInBoard/getGenderDiversityInBoardBackStageAsync", {
    params,
  });
};

export const apiPutGenderDiversityInBoard = (params) => {
  return axios.put("GenderDiversityInBoard/putGenderDiversityInBoardBackStageAsync", params);
};

export const apiDeleteGenderDiversityInBoard = (genderDiversityInBoardBackStageId) => {
  return axios.delete("GenderDiversityInBoard/deleteGenderDiversityInBoardBackStageAsync", {
    params: { genderDiversityInBoardBackStageId },
  });
};
