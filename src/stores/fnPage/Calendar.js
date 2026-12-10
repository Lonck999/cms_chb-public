import { defineStore } from "pinia";
import { ref } from "vue";
import {
  apiPostCalendar,
  apiDeleteCalendar,
  apiGetCalendar,
  apiPutCalendar,
} from "@/api/FnPage/calendar";
import { useCloned } from "@vueuse/core";

export const useCalendar = defineStore("useCalendar", () => {
  // create -------
  const int_param_post = {
    address_CN: "",
    address_ENG: "",

    startDate: "",
    endDate: "",

    event_CN: "",
    event_ENG: "",

    host_CN: "",
    host_ENG: "",

    link: "",
    place: "",
    calendarType: null,
  };
  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postCalendar = async (param = param_post.value) => {
    try {
      const res = await apiPostCalendar(param);
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = {
    CalendarBackStageId: null,
    Year: null,
    Keyword: "",
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: false,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);

  const data_get = ref({ status: true });
  const getCalendar = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetCalendar(param);
      dataStore.info = res.data.info;
      dataStore.infos = res.data.infos;
      dataStore.totalCount = res.data.totalCount;
      dataStore.status = res.data.status;
      dataStore.remark = res.data.remark;
      dataStore.errorMessage = res.data.errorMessage;
    } catch (error) {
      
    }
  };

  // put -------
  const param_put = ref({
    address_CN: "",
    address_ENG: "",
    calendarBackStageId: null,
    startDate: "",
    endDate: "",
    event_CN: "",
    event_ENG: "",
    host_CN: "",
    host_ENG: "",
    link: "",
    place: "",
    reviewrRemark: "",
    calendarType: "null",
  });

  const putCalendar = async (param = param_put.value) => {
    try {
      const res = await apiPutCalendar(param);
      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deleteCalendar = async (ID) => {
    try {
      const res = await apiDeleteCalendar(ID);
      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    param_get,
    param_post,
    param_put,
    deleteCalendar,
    getCalendar,
    intParamGet,
    intParamPost,
    postCalendar,
    putCalendar,
  };
});
