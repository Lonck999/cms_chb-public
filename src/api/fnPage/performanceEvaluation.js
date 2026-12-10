import axios from "axios";

// Annual -------
export const apiPostPerformanceEvaluation = (params) => {
  return axios.post(
    "PerformanceEvaluation/postPerformanceEvaluationBackStageAsync",
    params
  );
};

export const apiGetPerformanceEvaluation = (params) => {
  return axios.get(
    "PerformanceEvaluation/getPerformanceEvaluationBackStageAsync",
    {
      params,
    }
  );
};

export const apiPutPerformanceEvaluation = (params) => {
  return axios.put(
    "PerformanceEvaluation/putPerformanceEvaluationBackStageAsync",
    params
  );
};

export const apiDeletePerformanceEvaluation = (
  PerformanceEvaluationBackStageId
) => {
  return axios.delete(
    "PerformanceEvaluation/deletePerformanceEvaluationBackStageAsync",
    {
      params: { PerformanceEvaluationBackStageId },
    }
  );
};
