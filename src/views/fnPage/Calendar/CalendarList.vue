<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/common";
import { useCalendar } from "@/stores/FnPage/Calendar";
import { useGeneralStore } from "@/stores/General.js";

import SvgImg from "@/components/Svg.vue";
import Pagination from "@/components/Page.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

import dayjs from "dayjs";

const store_common = useCommonData();
const { dropdown_calendarType } = storeToRefs(store_common);
const { getCalendarType } = store_common;

const store_calendar = useCalendar();
const { data_get, param_get } = storeToRefs(store_calendar);
const { getCalendar, deleteCalendar, intParamGet } = store_calendar;

const store_general = useGeneralStore();
const { generalYearRange, showDeleteConfirmAlert } = storeToRefs(store_general);
const { leaveListPage, list_actionBtnName } = store_general;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  document.querySelector("body").classList.add("play", "load");

  await Promise.all([getCalendarType(), getCalendar()]);

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamGet();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "Calendar", param_get.value);
});

// refresh --------
const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getCalendar();
  document.querySelector("body").classList.remove("play", "load");
};

// delete -------
const deletedId = ref(null);
const deleteClick = (id) => {
  deletedId.value = id;
  showDeleteConfirmAlert.value = true;
};

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));

// calendar type trans ---
const calendarTypeTrans = (calendarType) => {
  const target = dropdown_calendarType.value.find(
    (type) => type.value === calendarType
  );

  return target?.text_CN ? target.text_CN : "-";
};

// dropdown -------
const dropdownChange = async () => {
  param_get.value.CurrentPage = 1;
  refresh();
};
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteCalendar"
    :Fn_refresh="refresh"
  />

  <div v-if="!isReview || isSuperManager" class="toolBox">
    <div class="btnBox">
      <router-link :to="{ name: 'CalendarAdd' }" title="新增" class="btn green">
        <SvgImg name="add"></SvgImg>新增
      </router-link>
    </div>
  </div>

  <div v-if="data_get.status" class="Card">
    <div class="searchBox">
      <div class="condition">
        <div class="selectBox">
          <span class="sTitle">年份</span>
          <label>
            <select v-model="param_get.Year" @change="dropdownChange()">
              <option :value="null">全部</option>
              <option
                v-for="year in generalYearRange"
                :key="year"
                :value="year"
              >
                {{ year }}
              </option>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>

        <label class="textType">
          <span class="sTitle">單元名稱關鍵字</span>
          <input
            type="text"
            v-model="param_get.Keyword"
            placeholder="請輸入關鍵字"
          />
        </label>
        <div class="btnBox">
          <router-link
            to=""
            title="搜尋"
            class="btn blueLight search"
            @click="dropdownChange()"
          >
            <SvgImg name="search"></SvgImg>
          </router-link>
        </div>
      </div>
    </div>

    <div class="tableListBox">
      <table>
        <thead>
          <tr>
            <th class="time two tc">日期</th>
            <th class="">分類</th>
            <th class="">項目</th>
            <th class="tc">主辦單位</th>
            <th class="">地點</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr v-for="item in data_get.infos" :key="item.calendarBackStageId">
              <td class="tc">
                {{ dayjs(item.startDate).format("YYYY/MM/DD") }}

                <template v-if="!!item.endDate">
                  ~ {{ dayjs(item.endDate).format("YYYY/MM/DD") }}
                </template>
              </td>

              <td class="">{{ calendarTypeTrans(item.calendarType) }}</td>
              <td class="">{{ item.event_CN ? item.event_CN : "-" }}</td>

              <td class="tc">{{ item.host_CN ? item.host_CN : "-" }}</td>
              <td class="">
                {{
                  item.place === "online"
                    ? "線上"
                    : item.address_CN
                    ? item.address_CN
                    : "-"
                }}
              </td>

              <td class="">
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'CalendarEdit',
                      params: { id: item.calendarBackStageId },
                    }"
                    title="編輯"
                    class="btn orgLight"
                    :class="[
                      list_actionBtnName(isReview, item.reviewStatus) === '編輯'
                        ? 'orgLight'
                        : 'grayLight',
                    ]"
                  >
                    <SvgImg name="review" />

                    {{ list_actionBtnName(isReview, item.reviewStatus) }}
                  </router-link>

                  <button
                    v-if="
                      !(
                        item.behaviorType === 'Del' &&
                        item.reviewStatus === 'Reviewing'
                      )
                    "
                    title="刪除"
                    class="btn redLight"
                    @click="deleteClick(item.calendarBackStageId)"
                  >
                    <SvgImg name="del"></SvgImg>刪除
                  </button>
                </div>
              </td>
            </tr>
          </template>

          <tr v-else>
            <td colspan="6"><p class="listEmpty">- 無資料 -</p></td>
          </tr>
        </tbody>
      </table>
    </div>

    <Pagination
      :currentPage="param_get.CurrentPage"
      :pageSize="param_get.PageSize"
      :totalCount="data_get.totalCount"
      :refresh="refresh"
      @pageSizeChange="(pageSize) => (param_get.PageSize = pageSize)"
      @pageChange="(currentPage) => (param_get.CurrentPage = currentPage)"
    />
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" src="@/assets/style/searchBox.scss" scoped></style>
<style lang="scss" scoped></style>
