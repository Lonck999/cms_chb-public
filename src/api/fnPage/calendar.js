import axios from "axios";

export const apiPostCalendar = (params) => {
  return axios.post("Calendar/postCalendarBackStageAsync", params);
};

export const apiGetCalendar = (params) => {
  return axios.get("Calendar/getCalendarBackStageAsync", { params });
};

export const apiPutCalendar = (params) => {
  return axios.put("Calendar/putCalendarBackStageAsync", params);
};

export const apiDeleteCalendar = (calendarBackStageId) => {
  return axios.delete("Calendar/delCalendarBackStageAsync", {
    params: { calendarBackStageId },
  });
};
