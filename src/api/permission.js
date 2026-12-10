import axios from "axios";

export const apiPostPermission = (param) => {
  return axios.post(`Permission/postPermissionAsync`, param);
};

export const apiGetPermission = (params) => {
  return axios.get("Permission/getPermissionListAsync", { params });
};

export const apiPutPermission = (param) => {
  return axios.put(`Permission/putPermissionAsync`, param);
};

export const apiDelPermission = (permissionId) => {
  return axios.delete(`Permission/deletePermissionAsync`, {
    params: { permissionId },
  });
};
