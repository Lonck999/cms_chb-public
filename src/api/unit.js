import axios from "axios";

export const apiPostUnit = (param) => {
  return axios.post("Unit/postUnitBackStageAsync", param);
};

export const apiGetUnit = (param) => {
  return axios.get("Unit/getUnitBackStageAsync", {
    params: {
      UnitBackStageId: param.unitBackStageId,
      UnitParentId: param.unitParentId,
      UnitContentTypeId: param.unitContentTypeId,
      Keyword: param.keyword,
      IsList: param.isList,
      IsReview: param.isReview,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
    },
  });
};

export const apiGetUnitPreview = (param) => {
  return axios.get('Unit/getUnitAsync', { params: param });
};

export const apiGetUnitContent = (param) => {
  return axios.get("Unit/getUnitContentBackStageAsync", {
    params: {
      UnitBackStageId: param.unitBackStageId,
      UnitParentId: param.unitParentId,
      UnitContentTypeId: param.unitContentTypeId,
      Keyword: param.keyword,
      IsList: param.isList,
      IsReview: param.isReview,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
    },
  });
};

export const apiGetWebContent = (unitBackStageId) => {
  return axios.get("Unit/getUnitContentBackStageDetailAsync", {
    params: { unitBackStageId },
  });
};

export const apiPutUnit = (param) => {
  return axios.put("Unit/putUnitBackStageAsync", param);
};

export const apiPutUnitContent = (param) => {
  return axios.put("Unit/putUnitContentBackStageAsync", param);
};

export const apiDeleteUnit = (unitBackStageId) => {
  return axios.delete("Unit/deleteUnitBackStageAsync", {
    params: { unitBackStageId },
  });
};

export const apiPutUnitSort = (params) => {
  return axios.put("Unit/putUnitSortAsync", params);
};
