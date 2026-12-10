import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import {
  apiPostUnit,
  apiGetUnit,
  apiDeleteUnit,
  apiPutUnit,
  apiPutUnitSort,
  apiGetUnitPreview
} from "@/api/unit";
import { useCloned } from "@vueuse/core";
import { useFileStore } from "@/stores/File";

export const useStructure = defineStore("useStructure", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  const upload_standard = {
    unitImageFile: {
      primaryKey: null,
      pathNumber: 27,
      tableName: "UnitsBackStage",
      uploadType: "UnitImage",
      isSingle: true,
    },
    unitSmallImageFile: {
      primaryKey: null,
      pathNumber: 104,
      tableName: "UnitsBackStage",
      uploadType: "UnitSmallImage",
      isSingle: true,
    },
  };

  // create -------
  const int_param_post = {
    unitParentId: 0,
    unitName_CN: "",
    unitName_ENG: "",
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postUnit = async (param = param_post.value) => {
    try {
      const res = await apiPostUnit(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    unitBackStageId: null,
    unitParentId: 0,
    unitContentTypeId: null,
    keyword: "",
    isList: true,
    isReview: false,
    isPage: false,
    currentPage: 1,
    pageSize: 10,
    orderBy: "Sort",
    isDesc: false,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });

  const getUnit = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetUnit(param);
      dataStore.info = res.data.info;
      dataStore.infos = res.data.infos;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
      dataStore.remark = res.data.remark;
      dataStore.sortData = res.data.sortData;
    } catch (error) {
      
    }
  };

    // read -------
    const int_preview_param_get = {
      UnitId: null,
      UnitParentId: null,
      UnitContentTypeId: null,
      Keyword: "",
      IsFront: true,
      IsList: false,
      IsPage: false,
      CurrentPage: 1,
      PageSize: 10,
      OrderBy: "",
      IsDesc: false,
    };
    const { cloned: preview_param_get, sync: intPreviewParamGet } = useCloned(int_preview_param_get);
    const preview_data_get = ref({ status: true });

  const getUnitPreview = async (
    param = preview_param_get.value,
    dataStore = preview_data_get.value
  ) => {
    try {
      const res = await apiGetUnitPreview(param);
      dataStore.info = res.data.info;
      dataStore.infos = res.data.infos;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
      dataStore.remark = res.data.remark;
      dataStore.sortData = res.data.sortData;
    } catch (error) {
      
    }
  };

  // put -------
  const param_put = ref({
    unitBackStageId: null,
    unitId: null,
    unitParentId: null,
    unitName_CN: "",
    unitName_ENG: "",
    unitImageFile: {},
    unitSmallImageFile: {},
    reviewrRemark: "",
  });

  const putUnit = async (param = param_put.value) => {
    try {
      const res = await apiPutUnit(param);
      if (res.data.status) primaryKey.value = res.data.info;

      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteUnit = async (id) => {
    try {
      const res = await apiDeleteUnit(id);
      return res;
    } catch (error) {
      
    }
  };

  // sort -------
  const param_sort = ref({
    unitParentId: null,
    sortDataList: [],
  });

  const putSortUnit = async (param = param_sort.value) => {
    try {
      const res = await apiPutUnitSort(param);
      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    param_get,
    param_post,
    param_put,
    param_sort,
    upload_standard,
    preview_param_get,
    preview_data_get,

    deleteUnit,
    getUnit,
    intParamGet,
    intParamPost,
    postUnit,
    putSortUnit,
    putUnit,
    getUnitPreview
  };
});
