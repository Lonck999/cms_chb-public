import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostPerformanceEvaluation,
  apiGetPerformanceEvaluation,
  apiPutPerformanceEvaluation,
  apiDeletePerformanceEvaluation,
} from "@/api/FnPage/performanceEvaluation";
import { useFileStore } from "@/stores/File";

export const usePerformanceEvaluation = defineStore(
  "usePerformanceEvaluation",
  () => {
    const store_file = useFileStore();
    const { primaryKey } = storeToRefs(store_file);

    // general -------
    const upload_standard = {
      CN: {
        file: {
          primaryKey: null,
          pathNumber: 54,
          tableName: "PerformanceEvaluationsBackStage",
          uploadType: "Chinese",
          isSingle: true,
        },
      },
      ENG: {
        file: {
          primaryKey: null,
          pathNumber: 55,
          tableName: "PerformanceEvaluationsBackStage",
          uploadType: "English",
          isSingle: true,
        },
      },
    };

    // create -------
    const int_param_post = {
      year: null,
      title_CN: "",
      title_ENG: "",
    };

    const { cloned: param_post, sync: intParamPost } =
      useCloned(int_param_post);

    const postPerformanceEvaluation = async (param = param_post.value) => {
      try {
        const res = await apiPostPerformanceEvaluation(param);
        if (res.data.status) primaryKey.value = res.data.info;
        return res;
      } catch (error) {
        
      }
    };

    // read -------
    const int_param_get = {
      PerformanceEvaluationBackStageId: null,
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

    const getPerformanceEvaluation = async (
      param = param_get.value,
      dataStore = data_get.value
    ) => {
      try {
        const res = await apiGetPerformanceEvaluation(param);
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
      performanceEvaluationBackStageId: null,
      year: null,
      title_CN: "",
      title_ENG: "",
      reviewrRemark: "",
    });

    const putPerformanceEvaluation = async (param = param_put.value) => {
      try {
        const res = await apiPutPerformanceEvaluation(param);
        if (res.data.status) primaryKey.value = res.data.info;
        return res;
      } catch (error) {
        
      }
    };

    // delete -------
    const deletePerformanceEvaluation = async (ID) => {
      try {
        const res = await apiDeletePerformanceEvaluation(ID);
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
      upload_standard,
      deletePerformanceEvaluation,
      getPerformanceEvaluation,
      intParamGet,
      intParamPost,
      postPerformanceEvaluation,
      putPerformanceEvaluation,
    };
  }
);
