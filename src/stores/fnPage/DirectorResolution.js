import { defineStore } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostDirectorResolution,
  apiGetDirectorResolution,
  apiPutDirectorResolution,
  apiDeleteDirectorResolution,
} from "@/api/FnPage/directorResolution";

export const useDirectorResolutionStore = defineStore(
  "useDirectorResolutionStore",
  () => {
    // create -------
    const int_param_post = {
      year: null,
      title_CN: "",
      title_ENG: "",
      directorResolutionContent: [
        {
          subTitle_CN: "",
          subTitle_ENG: "",
          content_CN: "",
          content_ENG: "",
          sort: 0,
        },
      ],
    };

    const { cloned: param_post, sync: intParamPost } =
      useCloned(int_param_post);

    const subTitleObject = {
      subTitle_CN: "",
      subTitle_ENG: "",
      content_CN: "",
      content_ENG: "",
      sort: 0,
    };

    const postDirectorResolution = async (param = param_post.value) => {
      try {
        const res = await apiPostDirectorResolution(param);
        // if (res.data.status) primaryKey.value = res.data.info;
        return res;
      } catch (error) {
        
      }
    };

    // read -------
    const int_param_get = {
      DirectorResolutionBackStageId: null,
      Year: null,
      Keyword: "",
      IsPage: true,
      CurrentPage: 1,
      PageSize: 10,
      OrderBy: "",
      IsDesc: false,
    };
    const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
    const data_get = ref({ status: true });

    const getDirectorResolution = async (
      param = param_get.value,
      dataStore = data_get.value
    ) => {
      try {
        const res = await apiGetDirectorResolution(param);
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
      directorResolutionBackStageId: null,
      year: null,
      title_CN: "",
      title_ENG: "",
      directorResolutionContent: [
        {
          subTitle_CN: "",
          content_CN: "",
          subTitle_ENG: "",
          content_ENG: "",
          sort: null,
        },
      ],
      reviewrRemark: "",
    });

    const putDirectorResolution = async (param = param_put.value) => {
      try {
        const res = await apiPutDirectorResolution(param);
        return res;
      } catch (error) {
        
      }
    };

    // delete -------
    const deleteDirectorResolution = async (ID) => {
      try {
        const res = await apiDeleteDirectorResolution(ID);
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
      subTitleObject,
      deleteDirectorResolution,
      getDirectorResolution,
      intParamGet,
      intParamPost,
      postDirectorResolution,
      putDirectorResolution,
    };
  }
);
