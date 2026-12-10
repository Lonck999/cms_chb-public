import axios from "axios";

export const apiGetMenu = (param) => {
  return axios.get(`Menu/getMenuAsync`, param);
};

export const apiGetAllMenu = (param) => {
  return axios.get(`Menu/getAllMenuAsync`, param);
};

export const apiGetAllUnit = () => {
  return axios.get("Menu/getAllUnitContentMenuAsync");
};
