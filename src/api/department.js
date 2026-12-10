import axios from "axios";

export const apiPostDepartment = (param) => {
  return axios.post(`Department/postDepartmentAsync`, param);
};

export const apiGetDepartment = (params) => {
  return axios.get("Department/getDepartmentAsync", {
    params,
  });
};

export const apiPutDepartment = (param) => {
  return axios.put(`Department/putDepartmentAsync`, param);
};

export const apiDelDepartment = (departmentId) => {
  return axios.delete(`Department/deleteDepartmentAsync`, {
    params: { departmentId },
  });
};

export const apiPutDepartmentIsEnable = (departmentId) => {
  return axios.put(`Department/putDepartmentEnableAsync`, { departmentId });
};
