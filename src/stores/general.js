import { defineStore } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import dayjs from "dayjs";
import { thousandTrans } from "@/assets/Javascript";

export const useGeneralStore = defineStore("useGeneralStore", () => {
  // 全局 component render key -------
  const forceUpdate = ref(0);

  // 年分產生器 -------
  const startYear = 1991;
  const thisYear = dayjs().year();
  const generalYearRange = ref([]);
  for (let i = startYear; i <= thisYear + 3; i++) {
    generalYearRange.value.push(i);
  }
  const customYearRange = (start) => {
    const result = [];
    for (let i = start; i <= thisYear; i++) {
      result.push(i);
    }

    return result;
  };

  // quarter generator -------
  const quarterTrans = (number) => {
    const transfer = Number(number);
    switch (transfer) {
      case 1:
        return "第一季";
      case 2:
        return "第二季";
      case 3:
        return "第三季";
      case 4:
        return "第四季";
      default:
        return number;
    }
  };

  // number  -------
  function numberOnly(event, lengthLimit) {
    const keysAllowed = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "."];
    const keyPressed = event.key;

    if (!keysAllowed.includes(keyPressed)) {
      event.preventDefault();
    } else {
      const fullValue = Number(event.target.value + keyPressed);
      const result = /^\d+(\.\d+)?$/.test(fullValue);

      if (!result) event.preventDefault();
    }
  }

  function numberOnlyNoPoint(event, lengthLimit) {
    if (!Number(event.target.value)) {
      event.target.value = event.target.value.replace(/\D/g, "");
    }
  }

  const plusZero = (num, afterPoint) => {
    const strNum = num.toString();

    if (strNum.includes(".")) {
      const front = strNum.split(".")[0];
      const end = strNum.split(".").at(-1);

      return `${front}.${end.padEnd(afterPoint, "0")}`;
    } else {
      return `${strNum}.00`;
    }
  };

  // specific for data, data_show
  const blurThousandTrans = (targetValue, name, dataStore) => {
    if (!targetValue) {
      dataStore[name] = null;
      dataStore[`${name}_show`] = null;
      return;
    }

    const numberTrans = Math.round(Number(targetValue) * 100) / 100;
    const numberSplit = numberTrans.toString().split(".");
    let result;
    // let numberTrans;

    if (numberSplit.length > 1) {
      const left = numberSplit[0];
      const right = numberSplit[1];

      result = `${thousandTrans(left)}.${right}`;
    } else {
      result = thousandTrans(numberSplit);
    }

    dataStore[name] = Number(numberTrans);
    dataStore[`${name}_show`] = result;
  };

  // datepicker  -------
  const dateFormat = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    return `${year}/${month}/${day}`;
  };

  const timeFormat = (time) => {
    const hour = String(time.getHours()).padStart(2, 0);
    const minute = String(time.getMinutes()).padStart(2, 0);
    return `${hour}:${minute}`;
  };

  const dateTrans = (date) => {
    if (!date) return;
    return dayjs(date).format("YYYY/MM/DD");
  };

  const timeTrans = (time) => {
    if (!time) return;
    return `${String(time.hours).padStart(2, 0)}:${String(
      time.minutes
    ).padStart(2, 0)}`;
  };

  // onInvalid submit -------
  const onInvalidSubmit = (moveHeight = 98) => {
    const target = document.querySelector(".errorType");
    if (target) {
      const height = target.offsetTop - moveHeight;
      window.scroll({
        top: height,
        behavior: "smooth",
      });
    }
  };

  // list page keep search condition -------
  const leaveListPage = (to, name, param) => {
    if (
      to.name === `${name}Add` ||
      to.name === `${name}Edit` ||
      to.name === `${name}Sort`
    ) {
      sessionStorage.setItem("param-get", JSON.stringify(param));
    } else {
      sessionStorage.removeItem("param-get", JSON.stringify(param));
    }
  };

  const leaveSettingPage = (to, name) => {
    if (to.name !== `${name}List`) {
      sessionStorage.removeItem("param-get");
    }
  };

  // light box -------
  const showConfirmLightBox = ref(false);
  const showDeleteConfirmAlert = ref(false);

  // edit page action button -------
  const edit_actionBtnName = (
    reviewState,
    reviewStatus,
    isSuperManager,
    isReview
  ) => {
    if (reviewStatus === "Reviewing") {
      if (reviewState) return "更新審核結果";
      else return false;
    } else {
      if (isSuperManager) return "儲存後送審";
      if (isReview) return false;
      else return "儲存後送審";
    }

    // if (reviewState) return "更新審核結果";
    // else if (reviewStatus === "Reviewing") return false;
    // else return "儲存後送審";
  };

  // list page action button -------
  const list_actionBtnName = (isReview, reviewStatus, isTemporarySave) => {
    if (reviewStatus === "Reviewing") return isReview ? "審核" : "審核中";
    if (isTemporarySave) return "暫存編輯中";
    return "編輯";
  };

  const sort_actionBtnName = (isReview, status_reviewing) => {
    if (status_reviewing) return isReview ? "排序審核" : "排序審核中";
    return "排序";
  };

  return {
    forceUpdate,
    generalYearRange,
    showConfirmLightBox,
    showDeleteConfirmAlert,

    blurThousandTrans,
    customYearRange,
    dateFormat,
    timeFormat,
    dateTrans,
    timeTrans,
    edit_actionBtnName,
    leaveListPage,
    leaveSettingPage,
    list_actionBtnName,
    numberOnly,
    numberOnlyNoPoint,
    onInvalidSubmit,
    plusZero,
    quarterTrans,
    sort_actionBtnName,
  };
});
