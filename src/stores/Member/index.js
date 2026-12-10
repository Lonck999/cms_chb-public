import { defineStore } from "pinia";
import { apiMemberIndex } from "@/api";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";

export const useMemberData = defineStore("useMemberData", () => {
  // read -------
  const int_param_get = {
    Keyword: "",
    MemberId: "",
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "memberName",
    IsDesc: true,
  };

  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({});
  const getMember = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    const { data } = await apiMemberIndex.apiGetMember(param);
    dataStore.info = data.info;
    dataStore.infos = data.infos;
    dataStore.totalCount = data.totalCount;
    dataStore.status = data.status;
    dataStore.remark = data.remark;
    dataStore.errorMessage = data.errorMessage;
  };

  return {
    param_get,
    data_get,
    intParamGet,
    getMember,
  };

});
