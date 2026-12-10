import axios from "axios";

export const apiPostFinancialQuarterly = (params) => {
  return axios.post(
    "FinancialQuarterly/postFinancialQuarterlyBackStageAsync",
    params
  );
};

export const apiGetFinancialQuarterly = (params) => {
  return axios.get("FinancialQuarterly/getFinancialQuarterlyBackStageAsync", {
    params,
  });
};

export const apiPutFinancialQuarterly = (params) => {
  return axios.put(
    "FinancialQuarterly/putFinancialQuarterlyBackStageAsync",
    params
  );
};

export const apiDeleteFinancialQuarterly = (financialQuarterlyBackStageId) => {
  return axios.delete(
    "FinancialQuarterly/deleteDirectorResolutionBackStageAsync",
    {
      params: { financialQuarterlyBackStageId },
    }
  );
};

export const apiPutFinancialQuarterlySort = (params) => {
  return axios.put("FinancialQuarterly/putFinancialQuarterlySortAsync", params);
};


// Annual -------
export const apiPostFinancialAnnual = (params) => {
  return axios.post(
    "FinancialAnnual/postFinancialAnnualBackStageAsync",
    params
  );
};

export const apiGetFinancialAnnual = (params) => {
  return axios.get("FinancialAnnual/getFinancialAnnualBackStageAsync", {
    params,
  });
};

export const apiPutFinancialAnnual = (params) => {
  return axios.put("FinancialAnnual/putFinancialAnnualBackStageAsync", params);
};

export const apiDeleteFinancialAnnual = (financialAnnualBackStageId) => {
  return axios.delete("FinancialAnnual/deleteFinancialAnnualBackStageAsync", {
    params: { financialAnnualBackStageId },
  });
};
