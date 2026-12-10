import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostCategory,
  apiGetCategory,
  apiGetCategoryDetail,
  apiGetFrontCategory,
  apiPutCategory,
  apiDeleteCategory,
} from "@/api/FnPage/category";

export const useCategoryStore = defineStore("useCategoryStore", () => {
  // create -------
  const int_param_post = {
    parameterName_CN: "",
    parameterName_ENG: "",
    colorCode: "#eeeeee",
    parameterType: "",
  };
  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postCategory = async (param = param_post.value) => {
    try {
      const res = await apiPostCategory(param);
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    DropDownParameterId: null,
    ParameterType: "",
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });

  const getCategory = async (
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

  // -------
  const int_param_getCategory = {
    DropDownParameterId: null,
    ParameterType: "",
  };
  const { cloned: param_getCategory, sync: intParamGetCategory } = useCloned(
    int_param_getCategory
  );
  const data_getCategory = ref({ status: true });
  const getFrontCategory = async (
    param = param_getCategory.value,
    dataStore = data_getCategory.value
  ) => {
    try {
      const res = await apiGetFrontCategory(param);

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
    parameterType: "",
  });
  const putCategory = async (param = param_put.value) => {
    try {
      const res = await apiPutCategory(param);
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteCategory = async (ID, parameterType) => {
    try {
      const res = await apiDeleteCategory({
        dropDownParameterId: ID,
        parameterType,
      });

      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    data_getCategory,
    param_get,
    param_getCategory,
    param_post,
    param_put,

    deleteCategory,
    getCategory,
    getFrontCategory,
    intParamGet,
    intParamGetCategory,
    intParamPost,
    postCategory,
    putCategory,
  };
});
