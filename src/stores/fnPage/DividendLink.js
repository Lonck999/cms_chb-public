import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import { apiGetDividendLink, apiPutDividendLink } from "@/api/FnPage/dividend";
import { useFileStore } from "@/stores/File";

export const useDividendLink = defineStore("useDividendLink", () => {
  // ---
  const data_get = ref({ status: true });
  const getDividendLink = async (dataStore = data_get.value) => {
    try {
      const { data } = await apiGetDividendLink();
      dataStore.info = data.info;
      //     dataStore.infos = data.infos;
      dataStore.status = data.status;
      dataStore.errorMessage = data.errorMessage;
      dataStore.remark = data.remark;
    } catch (error) {
      
    }
  };

  const param_put = ref({
    dividendLinkData: [
      {
        linkType: 1,
        link_CN: "",
        linkTitle_CN: "",
        link_ENG: "",
        linkTitle_ENG: "",
        sort: 1,
      },
    ],
    reviewrRemark: "",
  });

  const putDividendLink = async (param = param_put.value) => {
    try {
      const res = await apiPutDividendLink(param);

      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    param_put,

    getDividendLink,
    putDividendLink,
  };
});
