import { defineStore, storeToRefs } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiGetStewardshipPrincipleLink,
  apiPutStewardshipPrincipleLink,
} from "@/api/FnPage/stewardshipPrinciple";
import { useFileStore } from "@/stores/File";

export const useStewardshipPrincipleLink = defineStore(
  "useStewardshipPrincipleLink",
  () => {
    const data_get = ref({ status: true });
    const data_link_get = ref(null);
    const getStewardshipPrincipleLink = async (dataStore = data_get.value) => {
      try {
        const { data } = await apiGetStewardshipPrincipleLink();
        dataStore.info = data.info;
        //     dataStore.infos = data.infos;
        dataStore.status = data.status;
        dataStore.errorMessage = data.errorMessage;
        dataStore.remark = data.remark;
        data_link_get.value = data.info;
      } catch (error) {
        
      }
    };

    const param_put = ref({
      stewardshipPrincipleLinkData: [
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

    const putStewardshipPrincipleLink = async (param = param_put.value) => {
      try {
        const res = await apiPutStewardshipPrincipleLink(param);
        return res;
      } catch (error) {
        
      }
    };

    return {
      data_get,
      param_put,
      data_link_get,

      getStewardshipPrincipleLink,
      putStewardshipPrincipleLink,
    };
  }
);
