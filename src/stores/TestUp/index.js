import { defineStore } from "pinia";
import { ref } from "vue";
import { apiTestUpIndex } from "@/api";

export const useTestUpData = defineStore("useTestUpData", () => {
  const postTestUpData = ref({
    base64String: "",
    fileName: "",
  });
  const postTestUp = async (param) => {
    try {
      const { data } = await apiTestUpIndex.apiPostTestUp(param);
      res.value = data;
    } catch (error) {
      
    }
  };
  const res = ref("");
  return {
    postTestUpData,
    postTestUp,
    res,
  };
});
