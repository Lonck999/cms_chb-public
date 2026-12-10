import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostSustainableDevelop,
  apiDeleteSustainableDevelop,
  apiGetSustainableDevelop,
  apiPutSustainableDevelop,
  // apiPutSustainableDevelopSort,
} from "@/api/FnPage/sustainableDevelop.js";
import { useFileStore } from "@/stores/File";

export const useSustainableDevelop = defineStore(
  "useSustainableDevelop",
  () => {
    const store_file = useFileStore();
    const { primaryKey } = storeToRefs(store_file);

    // general -------
    const upload_standard = {
      CN: {
        file: {
          primaryKey: null,
          pathNumber: 106,
          tableName: "SustainableDevelopsBackStage",
          uploadType: "ChineseAnnex",
          isSingle: true,
        },
      },
      ENG: {
        file: {
          primaryKey: null,
          pathNumber: 107,
          tableName: "SustainableDevelopsBackStage",
          uploadType: "EnglishAnnex",
          isSingle: true,
        },
      },
    };

    // create -------
    const int_param_post = {
      year: null,
      date: "",
      title_CN: "",
      content_CN: "",
      title_ENG: "",
      content_ENG: "",
    };

    const { cloned: param_post, sync: intParamPost } =
      useCloned(int_param_post);

    const postSustainableDevelop = async (param = param_post.value) => {
      try {
        const res = await apiPostSustainableDevelop(param);
        if (res.data.status) primaryKey.value = res.data.info;
        return res;
      } catch (error) {
        
      }
    };

    // read -------
    const int_param_get = {
      SustainableDevelopBackStageId: null,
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

    const getSustainableDevelop = async (
      param = param_get.value,
      dataStore = data_get.value
    ) => {
      try {
        const { data } = await apiGetSustainableDevelop(param);
        dataStore.info = data.info;
        dataStore.infos = data.infos;
        dataStore.totalCount = data.totalCount;
        dataStore.status = data.status;
        dataStore.errorMessage = data.errorMessage;
        dataStore.remark = data.remark;
      } catch (error) {
        
      }
    };

    // put -------
    const param_put = ref({
      sustainableDevelopBackStageId: null,
      year: null,
      date: "",
      title_CN: "",
      title_ENG: "",
      content_CN: "",
      content_ENG: "",
      reviewrRemark: "",
    });

    const putSustainableDevelop = async (param = param_put.value) => {
      try {
        const res = await apiPutSustainableDevelop(param);
        if (res.data.status) primaryKey.value = res.data.info;
        return res;
      } catch (error) {
        
      }
    };

    // delete -------
    const deleteSustainableDevelop = async (ID) => {
      try {
        const res = await apiDeleteSustainableDevelop(ID);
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
      primaryKey,
      upload_standard,
      deleteSustainableDevelop,
      getSustainableDevelop,
      intParamGet,
      intParamPost,
      postSustainableDevelop,
      putSustainableDevelop,
    };
  }
);
