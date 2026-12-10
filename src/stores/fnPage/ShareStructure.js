import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  // apiPostShareholder,
  // apiGetShareholder,
  // apiPutShareholder,
  // apiDeleteShareholder,
  apiGetShareStructure,
  apiPutShareStructure,
} from "@/api/FnPage/shareStructure";

export const useShareStructureStore = defineStore(
  "useShareStructureStore",
  () => {
    // read -------
    const data_get = ref({ status: true });

    const getShareStructure = async (dataStore = data_get.value) => {
      try {
        const res = await apiGetShareStructure();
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
      shareholderStructureBackStageId: null,
      structureStandardDate: "",
      majorStandardDate: "",
      majorShareholderRemark: "",
      majorShareholderRemark_ENG: "",
      shareholderStructureContents: [
        {
          holders: null,
          shareholding: null,
          shareholderStructureName_CN: "",
          shareholderStructureName_ENG: "",
        },
      ],
      majorShareholders: [
        {
          shareholding: null,
          shareholdingRate: null,
          majorShareholderName_CN: "",
          majorShareholderName_ENG: "",
          // remark: "",
        },
      ],
      reviewrRemark: "",
    });

    const putShareStructure = async (param = param_put.value) => {
      try {
        const res = await apiPutShareStructure(param);

        // primaryKey.value = res.data.info;
        return res;
      } catch (error) {
        
      }
    };

    return {
      data_get,
      param_put,

      getShareStructure,
      putShareStructure,
    };
  }
);
