import axios from "axios";

export const apiCommonMemberList = (param) => {
  return axios.get(`Common/getMemberListAsync`, param);
};

export const apiCommonPermissionName = (param) => {
  return axios.get(`Common/getPermissionNameAsync`, param);
};

export const apiCommonPermission = (param) => {
  return axios.get(`Common/dropDownPermissionAsync`, param);
};

export const apiDropdownDepartment = (keyword = "") => {
  return axios.get(`Common/getDepartmentListAsync`, {
    params: { keyword },
  });
};

export const apiCommonUnitProductCategory = (param) => {
  return axios.get("Common/dropDownUnitForProductCategoryAsync", param);
};

export const apiCommonProductCategory = (param) => {
  return axios.get(
    `Common/dropDownProductCategoryAsync?productCategoryParentId=${
      param.productCategoryParentId ?? ""
    }&unitId=${param.unitId ?? ""}`,
    param
  );
};

export const apiGetDropdownUnit = (unitParentId) => {
  return axios.get("Common/dropDownUnitAsync", {
    params: {
      unitParentId: unitParentId,
    },
  });
};

export const apiGetDropdownUnitContentType = () => {
  return axios.get("Common/dropDownUnitContentTypeAsync");
};

export const apiGetDropdownProgramModel = () => {
  return axios.get("Common/dropDownProgramModelAsync");
};

export const apiGetDropdownKeyVisualCategory = () => {
  return axios.get("Common/dropDownKeyVisualCategoryAsync");
};

export const apiGetDropdownFormDownload = () => {
  return axios.get("Common/dropDownFromDownloadAsync");
};

export const apiGetDropdownReportType = () => {
  return axios.get("Common/dropDownReportTypeAsync");
};

export const apiGetDropdownCompanyRule = () => {
  return axios.get("Common/dropDownCompanyRuleListTypeAsync");
};

export const apiGetDropdownCSRType = () => {
  return axios.get("Common/dropDownCSRTypeAsync");
};

export const apiGetDropdownSocialMediaType = () => {
  return axios.get("Common/dropDownSocialMediaTypeAsync");
};

export const apiGetDropdownContentModel = () => {
  return axios.get("Common/dropDownContentModelAsync");
};

export const apiGetDropdownCalendarType = () => {
  return axios.get("Common/dropDownCalendarTypeAsync");
};

export const apiGetDropdownShareholderType = () => {
  return axios.get("Common/dropDownShareholderNameTypeAsync");
};

export const apiGetProgramModelPath = (programModelId) => {
  return axios.get("Common/getProgramModelPathAsync", {
    params: {
      programModelId: programModelId,
    },
  });
};

// ---
export const apiGetDropdownReviewTableName = () => {
  return axios.get("Common/dropDownReviewTableNameTypeAsync");
};

export const apiGetDropdownBehaviorType = () => {
  return axios.get("Common/dropDownBehaviorTypeAsync");
};

export const apiGetDropdownReviewStatus = () => {
  return axios.get("Common/dropDownReviewStatusAsync");
};
