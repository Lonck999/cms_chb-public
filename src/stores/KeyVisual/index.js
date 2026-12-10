import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { apiKeyVisualIndex } from "@/api";
import { useCloned } from "@vueuse/core";
import { useFileStore } from "@/stores/File";

export const useKeyVisualData = defineStore("useKeyVisualData", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  // general -------
  const upload_standard = {
    PC: {
      primaryKey: null,
      pathNumber: 17,
      tableName: "KeyVisualsBackStage",
      uploadType: "PC",
      isSingle: true,
    },
    Mobile: {
      primaryKey: null,
      pathNumber: 18,
      tableName: "KeyVisualsBackStage",
      uploadType: "CellPhone",
      isSingle: true,
    },
  };

  // Create -------
  const int_param_post = {
    keyVisualCategoryId: 1,
    keyVisualTitle_CN: "",
    keyVisualTitle_ENG: "",
    keyVisualPath: "",
    linkMode: true,
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postBanner = async (param = param_post.value) => {
    try {
      const res = await apiKeyVisualIndex.apiPostKeyVisual(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // Read -------
  const int_param_get = {
    KeyVisualBackStageId: null,
    KeyVisualId: null,
    KeyVisualCategoryId: null,
    IsReview: false,
    IsPage: false,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: true,
  };

  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });

  const getBanner = async (param = param_get.value) => {
    try {
      const { data } = await apiKeyVisualIndex.apiGetKeyVisual(param);
      data_get.value.info = data.info;
      data_get.value.infos = data.infos;
      data_get.value.totalCount = data.totalCount;
      data_get.value.status = data.status;
      data_get.value.remark = data.remark;
      data_get.value.errorMessage = data.errorMessage;
      data_get.value.sortData = data.sortData;
    } catch (error) {
      
    }
  };

  // Update -------
  const param_put = ref({
    keyVisualBackStageId: null,
    keyVisualCategoryId: 1,
    keyVisualTitle_CN: "",
    keyVisualTitle_ENG: "",
    keyVisualPath: "",
    linkMode: true,
    reviewrRemark: "",
  });

  const putBanner = async (param = param_put.value) => {
    try {
      const res = await apiKeyVisualIndex.apiPutKeyVisual(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  // Delete -------
  const deleteBanner = async (ID) => {
    try {
      const res = await apiKeyVisualIndex.apiDelKeyVisual(ID);
      return res;
    } catch (error) {
      
    }
  };
  // -------
  // -------
  // category -------
  const int_param_getCategory = {
    KeyVisualCategoryBackStageId: null,
    KeyVisualCategoryId: null,
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: true,
  };
  const { cloned: param_getCategory, sync: intParamGetCategory } = useCloned(
    int_param_getCategory
  );

  const data_getCategory = ref({});
  const getBannerCategory = async (param = param_getCategory.value) => {
    try {
      const { data } = await apiKeyVisualIndex.apiGetKeyVisualCategory(param);

      data_getCategory.value.info = data.info;
      data_getCategory.value.infos = data.infos;
      data_getCategory.value.status = data.status;
      data_getCategory.value.remark = data.remark;
      data_getCategory.value.errorMessage = data.errorMessage;
    } catch (error) {
      
    }
  };

  // ------
  const param_putCategory = ref({
    keyVisualCategoryBackStageId: null,
    title_CN: "",
    title_ENG: "",
    reviewrRemark: "",
    isEnable: false,
  });

  const putBannerCategory = async (param = param_putCategory.value) => {
    try {
      const res = await apiKeyVisualIndex.apiPutKeyVisualCategory(param);
      return res;
    } catch (error) {
      
    }
  };

  // sort -------
  const param_sort = ref({
    keyVisualCategoryId: 0,
    sortDataList: [
      // {
      //   backStageId: null,
      //   sort: null,
      // },
    ],
  });

  const putSortBanner = async (param = param_sort.value) => {
    try {
      const res = await apiKeyVisualIndex.apiPutKeyVisualSort(param);
      return res;
    } catch (error) {
      
    }
  };
  // const putBannerSort = async (IDArray) => {
  //   const res = await apiKeyVisualIndex.apiSortKeyVisual(IDArray);
  // };

  return {
    data_get,
    data_getCategory,
    param_get,
    param_getCategory,
    param_post,
    param_put,
    param_putCategory,
    param_sort,
    upload_standard,

    deleteBanner,
    getBanner,
    getBannerCategory,
    intParamGet,
    intParamGetCategory,
    intParamPost,
    postBanner,
    putBanner,
    putBannerCategory,
    putSortBanner,
  };
});
