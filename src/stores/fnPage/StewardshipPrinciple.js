import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostStewardshipPrinciple,
  apiGetStewardshipPrinciple,
  apiPutStewardshipPrinciple,
  apiDeleteStewardshipPrinciple,
  apiPutStewardshipPrincipleSort,
} from "@/api/FnPage/stewardshipPrinciple";
import { useFileStore } from "@/stores/File";

export const useStewardshipPrinciple = defineStore(
  "useStewardshipPrinciple",
  () => {
    const store_file = useFileStore();
    const { primaryKey } = storeToRefs(store_file);

    // general -------
    const upload_standard = {
      CN: {
        file: {
          primaryKey: null,
          pathNumber: 70,
          tableName: "StewardshipPrinciplesBackStage",
          uploadType: "Chinese",
          isSingle: true,
        },
      },
      ENG: {
        file: {
          primaryKey: null,
          pathNumber: 71,
          tableName: "StewardshipPrinciplesBackStage",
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

    const postStewardshipPrinciple = async (param = param_post.value) => {
      try {
        const res = await apiPostStewardshipPrinciple(param);
        if (res.data.status) primaryKey.value = res.data.info;
        return res;
      } catch (error) {
        
      }
    };

    // read -------
    const int_param_get = {
      StewardshipPrincipleBackStageId: null,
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

    const getStewardshipPrinciple = async (
      param = param_get.value,
      dataStore = data_get.value
    ) => {
      try {
        const { data } = await apiGetStewardshipPrinciple(param);
        dataStore.info = data.info;
        dataStore.infos = data.infos;
        dataStore.totalCount = data.totalCount;
        dataStore.status = data.status;
        dataStore.errorMessage = data.errorMessage;
        dataStore.remark = data.remark;
        dataStore.sortData = data.sortData;
        dataStore.linkData = data.linkData;
      } catch (error) {
        
      }
    };

    // put -------
    const param_put = ref({
      stewardshipPrincipleBackStageId: null,
      year: null,
      title_CN: "",
      title_ENG: "",
      reviewrRemark: "",
    });

    const putStewardshipPrinciple = async (param = param_put.value) => {
      try {
        const res = await apiPutStewardshipPrinciple(param);
        if (res.data.status) primaryKey.value = res.data.info;
        return res;
      } catch (error) {
        
      }
    };

    // delete -------
    const deleteStewardshipPrinciple = async (ID) => {
      try {
        const res = await apiDeleteStewardshipPrinciple(ID);
        return res;
      } catch (error) {
        
      }
    };

    // sort -------
    const param_sort = ref({
      year: null,
      sortDataList: [],
    });

    const putSortStewardshipPrinciple = async (param = param_sort.value) => {
      try {
        const res = await apiPutStewardshipPrincipleSort(param);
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
      upload_standard,

      deleteStewardshipPrinciple,
      getStewardshipPrinciple,
      intParamGet,
      intParamPost,
      postStewardshipPrinciple,
      putSortStewardshipPrinciple,
      putStewardshipPrinciple,
    };
  }
);
