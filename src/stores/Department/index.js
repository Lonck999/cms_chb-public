import { defineStore } from "pinia";
import { apiDepartmentIndex } from "@/api";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";

export const useDepartmentData = defineStore("useDepartmentData", () => {
  // create -------
  const int_param_post = ref({
    permissionId: 0,
    departmentName: "",
    departmentCodeName: "",
    remark: "",
  });
  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postDepartment = async (param = param_post.value) => {
    try {
      const res = await apiDepartmentIndex.apiPostDepartment(param);
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    DepartmentId: null,
    Keyword: "",
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: true,
  };

  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({});
  const getDepartment = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    const { data } = await apiDepartmentIndex.apiGetDepartment(param);
    dataStore.info = data.info;
    dataStore.infos = data.infos;
    dataStore.totalCount = data.totalCount;
    dataStore.status = data.status;
    dataStore.remark = data.remark;
    dataStore.errorMessage = data.errorMessage;
  };

  // update -------
  const param_put = ref({
    departmentId: null,
    permissionId: null,
    departmentName: "",
    departmentCodeName: "",
    remark: "",
  });
  const putDepartment = async (param = param_put.value) => {
    try {
      const res = await apiDepartmentIndex.apiPutDepartment(param);
      return res;
    } catch (error) {
      
    }
  };

  const putDepartmentEnable = async (id) => {
    try {
      const res = await apiDepartmentIndex.apiPutDepartmentIsEnable(id);

      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteDepartment = async (id) => {
    try {
      const res = await apiDepartmentIndex.apiDelDepartment(id);
      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    param_get,
    param_post,
    param_put,

    deleteDepartment,
    getDepartment,
    intParamGet,
    intParamPost,
    postDepartment,
    putDepartment,
    putDepartmentEnable,
  };
});
