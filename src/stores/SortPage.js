import { defineStore } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import dayjs from "dayjs";
import { thousandTrans } from "@/assets/Javascript";

export const useSortStore = defineStore("useSortStore", () => {
  const data_get = ref({});
  const param_put = ref({});

  return { data_get, param_put };
});
