import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiPostFinancialQuarterly,
  apiGetFinancialQuarterly,
  apiPutFinancialQuarterly,
  apiDeleteFinancialQuarterly,
  apiPutFinancialQuarterlySort,
} from "@/api/FnPage/financial";
import { useFileStore } from "@/stores/File";

export const useFinancialQuarterly = defineStore(
  "useFinancialQuarterly",
  () => {
    const store_file = useFileStore();
    const { primaryKey } = storeToRefs(store_file);

    // general -------
    const upload_standard = {
      CN: {
        file: {
          primaryKey: null,
          pathNumber: 32,
          tableName: "FinancialQuarterliesBackStage",
          uploadType: "Chinese",
          isSingle: true,
        },
      },
      ENG: {
        file: {
          primaryKey: null,
          pathNumber: 33,
          tableName: "FinancialQuarterliesBackStage",
          uploadType: "English",
          isSingle: true,
        },
      },
    };

    // create -------
    const int_param_post = {
      year: null,
      season: "",
      title_CN: "",
      title_ENG: "",
    };

    const { cloned: param_post, sync: intParamPost } =
      useCloned(int_param_post);

    const postFinancialQuarterly = async (param = param_post.value) => {
      try {
        const res = await apiPostFinancialQuarterly(param);
        if (res.data.status) primaryKey.value = res.data.info;
        return res;
      } catch (error) {
        
      }
    };

    // read -------
    const int_param_get = {
      FinancialQuarterlyBackStageId: null,
      Year: null,
      Season: null,
      Keyword: "",
      IsPage: true,
      CurrentPage: 1,
      PageSize: 10,
      OrderBy: "",
      IsDesc: false,
    };
    const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
    const data_get = ref({ status: true });

    const getFinancialQuarterly = async (
      param = param_get.value,
      dataStore = data_get.value
    ) => {
      try {
        const res = await apiGetFinancialQuarterly(param);

        dataStore.info = res.data.info;
        dataStore.infos = res.data.infos;
        dataStore.totalCount = res.data.totalCount;
        dataStore.status = res.data.status;
        dataStore.errorMessage = res.data.errorMessage;
        dataStore.remark = res.data.remark;
        dataStore.sortData = res.data.sortData;
      } catch (error) {
        
      }
    };

    // put -------
    const param_put = ref({
      financialQuarterlyBackStageId: null,
      year: null,
      season: "",
      title_CN: "",
      title_ENG: "",
      reviewrRemark: "",
    });

    const putFinancialQuarterly = async (param = param_put.value) => {
      try {
        const res = await apiPutFinancialQuarterly(param);
        if (res.data.status) primaryKey.value = res.data.info;
        return res;
      } catch (error) {
        
      }
    };

    // delete -------
    const deleteFinancialQuarterly = async (ID) => {
      try {
        const res = await apiDeleteFinancialQuarterly(ID);
        return res;
      } catch (error) {
        
      }
    };

    // sort -------
    const param_sort = ref({
      year: null,
      season: null,
      sortDataList: [],
    });

    const putSortFinancialQuarterly = async (param = param_sort.value) => {
      try {
        const res = await apiPutFinancialQuarterlySort(param);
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

      deleteFinancialQuarterly,
      getFinancialQuarterly,
      intParamGet,
      intParamPost,
      postFinancialQuarterly,
      putFinancialQuarterly,
      putSortFinancialQuarterly,
    };
  }
);
