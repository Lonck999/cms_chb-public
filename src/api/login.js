import axios from "axios";

export const apiLogin = (account, passWord) => {
  return axios.get(`Account/login?a=${account ?? ""}&p=${passWord ?? ""}`);
};

export const apiForget = (account) => {
  return axios.get("Account/forgetPd", { params: { account } });
};

export const apiChange = (param) => {
  return axios.get("Account/fUpdatePd", param);
};

export const apiADLogin = (params) => {
  return axios.get("Account/AD_login", { params });
};
