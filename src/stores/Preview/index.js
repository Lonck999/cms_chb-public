import { defineStore } from "pinia";
import { apiPreview } from "@/api";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";

export const usePreview = defineStore("preview", () => {
  const dataBox = ref({
    menu: [],
  });

  const getMenu = async () => {
    try {
      const { data } = await apiPreview.apiGetMenu();

      dataBox.value.menu = data.info.navigationBarUnits.filter((i) => {
        return i.unitParentId == 0;
      });
    } catch (error) {}
  };

  const shareholderStructureData = ref();
  const getShareholderStructure = async () => {
    try {
      const { data } = await apiPreview.apiGetShareholderStructure();

      shareholderStructureData.value = data.info;
    } catch (error) {}
  };

  const postTemporaryTtorageData = ref({ jsonString: "" });
  const previewId = ref(null);
  const postTemporaryTtorage = async () => {
    try {
      const { data } = await apiPreview.apiPostTemporaryTtorage(
        postTemporaryTtorageData.value
      );
      previewId.value = data.info;
    } catch (error) {}
  };

  const temporaryTtorageData = ref(null);
  const getTemporaryTtorage = async (id) => {
    try {
      const { data } = await apiPreview.apiGetTemporaryTtorage(id);

      temporaryTtorageData.value = data.info;
    } catch (error) {}
  };

  const deleteTemporaryTtorage = async (id) => {
    try {
      const res = await apiPreview.apiDeleteTemporaryTtorage(id);
    } catch (error) {}
  };

  const postFileTempParam = ref({
    fileBase64String: "",
    fileName: "",
    pathNumber: 115,
  });
  const fileTempUrl = ref("");
  const getFileTemp = async () => {
    try {
      const { data } = await apiPreview.apiPostFileTemp(
        postFileTempParam.value
      );
      fileTempUrl.value = data.info;
    } catch (error) {}
  };

  const deleteFileTempParam = ref({
    fileName: "",
    pathNumber: 115,
  });
  const deleteFileTemp = async () => {
    try {
      const res = await apiPreview.apiDeleteFileTemp(deleteFileTempParam.value);
    } catch (error) {}
  };

  const postValueCalculateParam = ref({
    value: null,
  });
  const valueCalculate = ref(null)
  const postValueCalculate = async () => {
    try {
      const res = await apiPreview.apiPostValueCalculate(postValueCalculateParam.value);
      valueCalculate.value = res.data.info
    } catch (error) {}
  };

  return {
    dataBox,
    shareholderStructureData,
    postTemporaryTtorageData,
    previewId,
    temporaryTtorageData,
    postFileTempParam,
    fileTempUrl,
    deleteFileTempParam,
    postValueCalculateParam,
    valueCalculate,

    getMenu,
    getShareholderStructure,
    postTemporaryTtorage,
    getTemporaryTtorage,
    deleteTemporaryTtorage,
    getFileTemp,
    deleteFileTemp,
    postValueCalculate
  };
});
