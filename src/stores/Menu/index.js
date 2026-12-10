import { ref } from "vue";
import { defineStore } from "pinia";
import { apiMenuIndex } from "@/api";

export const useMenuData = defineStore("useMenuData", () => {
  const menuInfo = ref([]);
  const getMenu = async () => {
    try {
      const res = await apiMenuIndex.apiGetMenu();
      menuInfo.value = res.data.infos;

    } catch (error) {
      
    }
  };

  const data_getAllMenu = ref({});
  const getAllMenu = async (dataStore = data_getAllMenu.value) => {
    try {
      const res = await apiMenuIndex.apiGetAllMenu();
      dataStore.infos = res.data.infos;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
    } catch (error) {
      
    }
  };

  // web content -------
  const data_getAllUnit = ref({});
  const getAllUnit = async (dataStore = data_getAllUnit.value) => {
    try {
      const res = await apiMenuIndex.apiGetAllUnit();

      dataStore.infos = res.data.infos;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
      dataStore.message = res.data.message;
    } catch (error) {
      
    }
  };

  return {
    data_getAllMenu,
    data_getAllUnit,
    menuInfo,
    getAllMenu,
    getAllUnit,
    getMenu,
  };
});
