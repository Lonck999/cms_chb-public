import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostCategory,
  apiGetCategory,
  apiGetCategoryDetail,
  apiPutCategory,
  apiDeleteCategory,
} from "@/api/FnPage/category";

export const useCSRTypeStore = defineStore("useCSRTypeStore", () => {
  // create -------
  const int_param_post = {
    parameterName_CN: "",
    parameterName_ENG: "",
    colorCode: "#eeeeee",
    parameterType: "SustainabilityPerformanceType",
  };
  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postCSRType = async (param = param_post.value) => {
    try {
      const res = await apiPostCategory(param);
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    DropDownParameterId: null,
    ParameterType: "SustainabilityPerformanceType",
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });

  const getCSRType = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetCategory(param);
      dataStore.info = res.data.info;
      dataStore.infos = res.data.infos;
      dataStore.totalCount = res.data.totalCount;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
      dataStore.remark = res.data.remark;
    } catch (error) {
      
    }
  };

  const data_getDetail = ref({ status: true });
  const getCSRTypeDetail = async (
    param = param_get.value,
    dataStore = data_getDetail.value
  ) => {
    try {
      const res = await apiGetCategoryDetail(param);

      dataStore.info = res.data.info;
      dataStore.infos = res.data.infos;
      dataStore.totalCount = res.data.totalCount;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
      dataStore.remark = res.data.remark;
    } catch (error) {
      
    }
  };

  // put -------
  const param_put = ref({
    colorCode: "#eeeeee",
    dropDownParameterId: null,
    parameterName_CN: "",
    parameterName_ENG: "",
    parameterType: "SustainabilityPerformanceType",
  });
  const putCSRType = async (param = param_put.value) => {
    try {
      const res = await apiPutCategory(param);
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteCSRType = async (ID) => {
    try {
      const res = await apiDeleteCategory({
        dropDownParameterId: ID,
        parameterType: "SustainabilityPerformanceType",
      });

      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    data_getDetail,
    param_get,
    param_post,
    param_put,

    deleteCSRType,
    getCSRType,
    getCSRTypeDetail,
    intParamGet,
    intParamPost,
    postCSRType,
    putCSRType,
  };
});
