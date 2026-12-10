import { defineStore } from "pinia";
import { ref } from "vue";
import { apiSeoMangeIndex } from "@/api";
export const useSeoMangeData = defineStore("seoMange", () => {
  const param_getSeoMange = ref({
    SeoManageId: 1,
    IsPage: false,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: false,
  });
  const param_putSeoMange = ref({
    seoManageId: 0,
    title: "",
    keywords: ["", "", "", "", ""],
    desCription: "",
  });

  const getSeoMange = async () => {
    try {
      const { data } = await apiSeoMangeIndex.apiGetSeoMange(
        param_getSeoMange.value
      );
      if (data.info) param_putSeoMange.value = data.info;
    } catch (error) {
      
    }
  };

  const putSeoMange = async () => {
    try {
      const { data } = await apiSeoMangeIndex.apiPutSeoMange(
        param_putSeoMange.value
      );
    } catch (error) {
      
    }
  };
  return {
    param_getSeoMange,
    param_putSeoMange,
    getSeoMange,
    putSeoMange,
  };
});
