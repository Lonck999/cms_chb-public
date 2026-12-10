import { defineStore } from "pinia";
import { apiCommonIndex } from "@/api";

export const useCommonData = defineStore("useCommonData", {
  state: () => {
    return {
      commonMemberListData: {
        infos: "",
      },
      commonPermissionNameData: {
        infos: "",
      },
      commonPermissionData: {
        infos: "",
      },
      commonUnitProductCategoryData: {
        infos: "",
      },
      commonParamPostProductCategoryData: {
        productCategoryParentId: 0,
        unitId: 0,
      },
      commonProductCategoryData: {
        infos: "",
      },
      data_dropdownUnit: {},
      data_dropdownUnitContentType: {},
      data_dropdownProgramModel: {},
      data_dropdownKeyVisualCategory: {},
      data_dropdownFormDownload: [],
      data_dropdownReportType: [],
      data_dropdownCompanyRule: [],
      data_dropdownReviewTableName: [],
      data_dropdownCSR: [],
    };
  },
  actions: {
    async actionCommonMemberList() {
      await apiCommonIndex.apiCommonMemberList().then((res) => {
        this.commonMemberListData.infos = res.data.infos;
      });
    },
    async actionCommonPermissionName() {
      await apiCommonIndex.apiCommonPermissionName().then((res) => {
        this.commonPermissionNameData.infos = res.data.infos;
      });
    },
    async actionCommonPermission() {
      await apiCommonIndex.apiCommonPermission().then((res) => {
        this.commonPermissionData.infos = res.data.infos;
      });
    },
    async actionCommonUnitProductCategory() {
      await apiCommonIndex.apiCommonUnitProductCategory().then((res) => {
        this.commonUnitProductCategoryData.infos = res.data.infos;
      });
    },
    async actionCommonProductCategory() {
      await apiCommonIndex
        .apiCommonProductCategory(this.commonParamPostProductCategoryData)
        .then((res) => {
          this.commonProductCategoryData.infos = res.data.infos;
        });
    },
    async actionGetDropdownUnit(
      unitParentId = null,
      data_store = this.data_dropdownUnit
    ) {
      try {
        const { data } = await apiCommonIndex.apiGetDropdownUnit(unitParentId);
        data_store.infos = data.infos;
        data_store.status = data.status;
      } catch (error) {
        
      }
    },
    async actionGetDropdownUnitContentType() {
      try {
        const { data } = await apiCommonIndex.apiGetDropdownUnitContentType();
        this.data_dropdownUnitContentType.infos = data.infos;
        this.data_dropdownUnitContentType.status = data.status;
      } catch (error) {
        
      }
    },
    async actionGetDropdownProgramModel() {
      try {
        const { data } = await apiCommonIndex.apiGetDropdownProgramModel();
        this.data_dropdownProgramModel.infos = data.infos;
        this.data_dropdownProgramModel.status = data.status;
      } catch (error) {
        
      }
    },
    async actionCommonKeyVisualCategory() {
      try {
        const { data } = await apiCommonIndex.apiGetDropdownKeyVisualCategory();
        this.data_dropdownKeyVisualCategory = data.infos;
      } catch (error) {
        
      }
    },
    async getCommonFormDownload() {
      try {
        const { data } = await apiCommonIndex.apiGetDropdownFormDownload();
        this.data_dropdownFormDownload = data.infos;
      } catch (error) {
        
      }
    },
    async getCommonReportType() {
      try {
        const { data } = await apiCommonIndex.apiGetDropdownReportType();
        this.data_dropdownReportType = data.infos;
      } catch (error) {
        
      }
    },
    async getCommonCompanyRule() {
      try {
        const { data } = await apiCommonIndex.apiGetDropdownCompanyRule();
        this.data_dropdownCompanyRule = data.infos;
      } catch (error) {
        
      }
    },
    async getCommonReviewTableName() {
      try {
        const { data } = await apiCommonIndex.apiGetDropdownReviewTableName();
        this.data_dropdownReviewTableName = data.infos;
      } catch (error) {
        
      }
    },
    async getCommonCSR() {
      try {
        const { data } = await apiCommonIndex.apiGetDropdownCSRType();
        this.data_dropdownCSR = data.infos;
      } catch (error) {
        
      }
    },
  },
});
