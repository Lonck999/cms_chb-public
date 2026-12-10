import axios from "axios";

export const apiPostMonthlyIncome = (params) => {
  return axios.post(
    "MonthlyOperatingIncomeStatement/postMonthlyOperatingIncomeStatementBackStageAsync",
    params
  );
};

export const apiGetMonthlyIncome = (params) => {
  return axios.get(
    "MonthlyOperatingIncomeStatement/getMonthlyOperatingIncomeStatementBackStageAsync",
    { params }
  );
};

export const apiPutMonthlyIncome = (params) => {
  return axios.put(
    "MonthlyOperatingIncomeStatement/putMonthlyOperatingIncomeStatementBackStageAsync",
    params
  );
};

export const apiDeleteMonthlyIncome = (
  monthlyOperatingIncomeStatementBackStageId
) => {
  return axios.delete(
    "MonthlyOperatingIncomeStatement/deleteMonthlyOperatingIncomeStatementBackStageAsync",
    {
      params: { monthlyOperatingIncomeStatementBackStageId },
    }
  );
};
