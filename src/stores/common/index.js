import { defineStore } from "pinia";
import { apiCommonIndex } from "@/api";
import { ref } from "vue";
import { apiGetCategory } from "@/api/fnPage/category";

export const useCommonData = defineStore("useCommonData", () => {
  const dropdown_memberList = ref({ infos: "" });
  const getDropdownMemberList = async () => {
    try {
      const res = await apiCommonIndex.apiCommonMemberList();
      dropdown_memberList.value.infos = res.data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_permissionName = ref({});
  const getDropdownPermissionName = async () => {
    try {
      const res = await apiCommonIndex.apiCommonPermissionName();
      dropdown_permissionName.value.infos = res.data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_permission = ref({});
  const getDropdownPermission = async () => {
    try {
      const res = await apiCommonIndex.apiCommonPermission();
      dropdown_permission.value.infos = res.data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_unit = ref({});
  const getDropdownUnit = async (
    unitParentId = null,
    data_store = dropdown_unit.value
  ) => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownUnit(unitParentId);
      data_store.infos = data.infos;
      data_store.status = data.status;
    } catch (error) {
      
    }
  };

  const dropdown_unitContentType = ref({});
  const getDropdownUnitContentType = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownUnitContentType();
      dropdown_unitContentType.value.infos = data.infos;
      dropdown_unitContentType.value.status = data.status;
    } catch (error) {
      
    }
  };

  const dropdown_programModel = ref({});
  const getDropdownProgramModel = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownProgramModel();
      dropdown_programModel.value.infos = data.infos;
      dropdown_programModel.value.status = data.status;
    } catch (error) {
      
    }
  };

  const dropdown_keyVisualCategory = ref({});
  const getDropdownKeyVisualCategory = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownKeyVisualCategory();
      dropdown_keyVisualCategory.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_formDownload = ref([]);
  const getDropdownFormDownload = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownFormDownload();
      dropdown_formDownload.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_reportType = ref([]);
  const getDropdownReportType = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownReportType();
      dropdown_reportType.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_companyRule = ref([]);
  const getDropdownCompanyRule = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownCompanyRule();
      dropdown_companyRule.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_CSR = ref([]);
  const getDropdownCSR = async () => {
    try {
      const { data } = await apiGetCategory({
        ParameterType: "SustainabilityPerformanceType",
      });
      dropdown_CSR.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_department = ref({});
  const getDropdownDepartment = async (keyword) => {
    try {
      const { data } = await apiCommonIndex.apiDropdownDepartment(keyword);
      dropdown_department.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_socialMediaType = ref({});
  const getSocialMediaType = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownSocialMediaType();
      dropdown_socialMediaType.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_contentModel = ref();
  const getContentModel = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownContentModel();
      dropdown_contentModel.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_calendarType = ref();
  const getCalendarType = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownCalendarType();
      dropdown_calendarType.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_shareholderType = ref();
  const getDropdownShareholderType = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownShareholderType();
      dropdown_shareholderType.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_programModelPath = ref();
  const programModelId = ref(null);
  const getDropdownProgramModelPath = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetProgramModelPath(
        programModelId.value
      );
      dropdown_programModelPath.value = data.info;
    } catch (error) {
      
    }
  };

  // -----------------------------------------------------
  const dropdown_reviewTableName = ref([]);
  const getDropdownReviewTableName = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownReviewTableName();
      dropdown_reviewTableName.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_behaviorType = ref();
  const getDropdownBehaviorType = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownBehaviorType();
      dropdown_behaviorType.value = data.infos;
    } catch (error) {
      
    }
  };

  const dropdown_reviewStatus = ref();
  const getDropdownReviewStatus = async () => {
    try {
      const { data } = await apiCommonIndex.apiGetDropdownReviewStatus();
      dropdown_reviewStatus.value = data.infos;
    } catch (error) {
      
    }
  };

  return {
    dropdown_behaviorType,
    dropdown_calendarType,
    dropdown_companyRule,
    dropdown_contentModel,
    dropdown_CSR,
    dropdown_department,
    dropdown_reviewStatus,
    dropdown_formDownload,
    dropdown_keyVisualCategory,
    dropdown_memberList,
    dropdown_permission,
    dropdown_permissionName,
    dropdown_programModel,
    dropdown_programModelPath,
    dropdown_reportType,
    dropdown_reviewTableName,
    dropdown_shareholderType,
    dropdown_socialMediaType,
    dropdown_unit,
    dropdown_unitContentType,
    programModelId,

    getCalendarType,
    getContentModel,
    getDropdownBehaviorType,
    getDropdownCompanyRule,
    getDropdownCSR,
    getDropdownDepartment,
    getDropdownFormDownload,
    getDropdownKeyVisualCategory,
    getDropdownMemberList,
    getDropdownPermission,
    getDropdownPermissionName,
    getDropdownProgramModel,
    getDropdownProgramModelPath,
    getDropdownReportType,
    getDropdownReviewStatus,
    getDropdownReviewTableName,
    getDropdownShareholderType,
    getDropdownUnit,
    getDropdownUnitContentType,
    getSocialMediaType,
  };
});
