import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import { apiGetHomeContent, apiPutHomeContent } from "@/api/FnPage/homeContent";
import { useFileStore } from "@/stores/File";

export const useHomeContentStore = defineStore("useHomeContentStore", () => {
  const store_file = useFileStore();
  const { primaryKey } = storeToRefs(store_file);

  // read -------
  const data_get = ref({ status: true });
  const getHomeContent = async (dataStore = data_get.value) => {
    try {
      const res = await apiGetHomeContent();

      dataStore.info = res.data.info;
      dataStore.totalCount = res.data.totalCount;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
      dataStore.remark = res.data.remark;
    } catch (error) {
      
    }
  };

  const param_put = ref({
    chairmansWord_CN: "",
    chairmansWord_ENG: "",
    homeContentBackStageId: null,
    honorAndAffirmation_CN: "",
    honorAndAffirmation_ENG: "",
    reviewrRemark: "",
    sustainabilityReport_CN: "",
    sustainabilityReport_ENG: "",
    titleOne_CN: "",
    titleOne_ENG: "",
    titleThree_CN: "",
    titleThree_ENG: "",
    titleTwo_CN: "",
    titleTwo_ENG: "",
    unitOne_CN: "",
    unitOne_ENG: "",
    unitThree_CN: "",
    unitThree_ENG: "",
    unitTwo_CN: "",
    unitTwo_ENG: "",
    valueOne: "",
    valueThree: "",
    valueTwo: "",
    year: null,

    visionOne_CN: "",
    visionOne_ENG: "",
    visionTwo_CN: "",
    visionTwo_ENG: "",
    visionThree_CN: "",
    visionThree_ENG: "",

    // 240130 ---
    areaOneTitleOne_CN: "",
    areaOneTitleOne_ENG: "",
    areaOneTitleTwo_CN: "",
    areaOneTitleTwo_ENG: "",
    areaOneSubTitle_CN: "",
    areaOneSubTitle_ENG: "",

    areaTwoTitleOne_CN: "",
    areaTwoTitleOne_ENG: "",
    areaTwoSubTitle_CN: "",
    areaTwoSubTitle_ENG: "",
  });

  const putHomeContent = async (param = param_put.value) => {
    try {
      const res = await apiPutHomeContent(param);
      if (res.data.status) primaryKey.value = res.data.info;
      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    param_put,
    getHomeContent,
    putHomeContent,
  };
});
