import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import { apiGetBehavior, apiGetBehaviorType } from "@/api/behavior";

export const useBehaviorStore = defineStore("useBehaviorStore", () => {
  // -------
  const int_param_get = {
    StartTime: "",
    EndTime: "",
    TableName: "",
  };

  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);

  const data_get = ref({});

  const getBehavior = async (param = param_get.value) => {
    try {
      const res = await apiGetBehavior(param);
      return res;
    } catch (error) {
      
    }
  };

  // -------
  const dropdown_behaviorType = ref({});

  const getBehaviorType = async (dataStore = dropdown_behaviorType.value) => {
    try {
      const res = await apiGetBehaviorType();

      dataStore.errorMessage = res.data.errorMessage;
      dataStore.infos = res.data.infos;
      dataStore.status = res.data.status;
      dataStore.totalCount = res.data.totalCount;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    param_get,
    dropdown_behaviorType,

    getBehavior,
    getBehaviorType,
    intParamGet,
  };
});
