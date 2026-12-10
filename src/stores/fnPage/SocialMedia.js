import { defineStore } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostSocialMedia,
  apiDeleteSocialMedia,
  apiGetSocialMedia,
  apiPutSocialMedia,
  apiPutSocialMediaSort,
  apiPutSocialMediaTop,
} from "@/api/FnPage/socialMedia.js";

export const useSocialMediaStore = defineStore("useSocialMediaStore", () => {
  // create -------
  const int_param_post = {
    socialMediaTypeId: 1,
    link: "",
    title_CN: "",
    title_ENG: "",
    date: "",
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postSocialMedia = async (param = param_post.value) => {
    try {
      const res = await apiPostSocialMedia(param);
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    SocialMediaBackStageId: null,
    Keyword: "",
    IsTop: null,
    IsPage: false,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: false,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });

  const getSocialMedia = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const { data } = await apiGetSocialMedia(param);
      dataStore.info = data.info;
      dataStore.infos = data.infos;
      dataStore.totalCount = data.totalCount;
      dataStore.status = data.status;
      dataStore.errorMessage = data.errorMessage;
      dataStore.remark = data.remark;
      dataStore.sortData = data.sortData;
    } catch (error) {
      
    }
  };

  // put -------
  const param_put = ref({
    socialMediaBackStageId: null,
    socialMediaTypeId: null,
    link: "",
    title_CN: "",
    title_ENG: "",
    date: "",
    reviewrRemark: "",
  });

  const putSocialMedia = async (param = param_put.value) => {
    try {
      const res = await apiPutSocialMedia(param);
      return res
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteSocialMedia = async (ID) => {
    try {
      const res = await apiDeleteSocialMedia(ID);
      return res;
    } catch (error) {
      
    }
  };

  // sort -------
  const putSocialMediaTop = async (ID) => {
    try {
      const res = await apiPutSocialMediaTop(ID);
      return res
    } catch (error) {
      
    }
  };

  // sort -------
  const param_sort = ref({
    sortDataList: [
      // {
      //   backStageId: null,
      //   sort: null,
      // },
    ],
  });

  const putSortSocialMedia = async (param = param_sort.value) => {
    try {
      const res = await apiPutSocialMediaSort(param);
      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    int_param_get,
    param_get,
    param_post,
    param_put,
    param_sort,

    deleteSocialMedia,
    getSocialMedia,
    intParamGet,
    intParamPost,
    postSocialMedia,
    putSocialMedia,
    putSocialMediaTop,
    putSortSocialMedia,
  };
});
