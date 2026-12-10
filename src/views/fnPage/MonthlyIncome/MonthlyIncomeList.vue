<script setup>
import { onMounted, onUnmounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { thousandTrans, monthTrans } from "@/assets/Javascript";
import { useMonthlyIncome } from "@/stores/FnPage/MonthlyIncome.js";
import { useGeneralStore } from "@/stores/General.js";

import SvgImg from "@/components/Svg.vue";
import Pagination from "@/components/Page.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const store_monthlyIncome = useMonthlyIncome();
const { param_get, data_get } = storeToRefs(store_monthlyIncome);
const { getMonthlyIncome, intParamGet, deleteMonthlyIncome } =
  store_monthlyIncome;

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const { customYearRange, leaveListPage, list_actionBtnName } = store_general;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;
  document.querySelector("body").classList.add("play", "load");
  await getMonthlyIncome();
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamGet();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "MonthlyIncome", param_get.value);
});

// refresh -------
const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getMonthlyIncome();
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

// dropdown -------
const dropdownChange = async () => {
  param_get.value.CurrentPage = 1;
  refresh();
};
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteMonthlyIncome"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="toolBox">
    <div class="btnBox">
      <router-link
        v-if="!isReview || isSuperManager"
        :to="{ name: 'MonthlyIncomeAdd' }"
        title="新增"
        class="btn green"
      >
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
                v-for="year in customYearRange(2011)"
                :key="year"
                :value="year"
              >
                {{ year }}
              </option>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>
        <div class="selectBox">
          <span class="sTitle">月份</span>
          <label>
            <select v-model="param_get.Month" @change="dropdownChange()">
              <option :value="null">全部</option>
              <option v-for="month in 12" :key="month" :value="month">
                {{ month }}
              </option>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>
      </div>
    </div>

    <div class="tableListBox">
      <table>
        <thead>
          <tr>
            <th class="tc">年份</th>
            <th class="tc w100">月份</th>
            <th class="tr">
              合併營業收益(千元)<br />
              累積合併營業收益(千元)
            </th>
            <th class="tr">
              合併稅前淨利(千元)<br />
              累積合併稅前淨利(千元)
            </th>
            <th class="tr">
              合併稅前每股盈餘(元)<br />
              累積合併稅前淨利(千元)
            </th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr
              v-for="item in data_get.infos"
              :key="item.monthlyOperatingIncomeStatementBackStageId"
            >
              <td class="year tc">{{ item.year }}</td>
              <td class="year tc">{{ monthTrans(item.month) }}</td>
              <td class="tr">
                {{ thousandTrans(item.operatingIncome) }}
                <br />
                {{ thousandTrans(item.accumulationOperatingIncome) }}
              </td>
              <td class="tr">
                {{ thousandTrans(item.netProfitBeforeTax) }}
                <br />
                {{ thousandTrans(item.accumulationNetProfitBeforeTax) }}
              </td>
              <td class="tr">
                {{ item.epsBeforeTax }}<br />
                {{ item.accumulationEPSBeforeTax }}
              </td>
              <td class="">
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'MonthlyIncomeEdit',
                      params: {
                        id: item.monthlyOperatingIncomeStatementBackStageId,
                      },
                    }"
                    title="編輯"
                    class="btn"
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
                    v-if="item.reviewStatus !== 'Reviewing'"
                    title="新增"
                    class="btn redLight"
                    @click="
                      deleteClick(
                        item.monthlyOperatingIncomeStatementBackStageId
                      )
                    "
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
