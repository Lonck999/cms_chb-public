<script setup>
import { onMounted, onUnmounted, ref, computed } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import SvgImg from "@/components/Svg.vue";
import Pagination from "@/components/Page.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import Icons from "@/components/icons/Icons.vue";

import { useDividendStore } from "@/stores/FnPage/Dividend.js";
import { useGeneralStore } from "@/stores/General.js";

import dayjs from "dayjs";

const store_dividend = useDividendStore();
const { param_get, data_get } = storeToRefs(store_dividend);
const { getDividend, intParamGet, deleteDividend } = store_dividend;

const store_general = useGeneralStore();
const { generalYearRange, showDeleteConfirmAlert } = storeToRefs(store_general);
const { plusZero, leaveListPage, list_actionBtnName } = store_general;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;
  refresh();
});

onUnmounted(() => {
  intParamGet();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "Dividend", param_get.value);
});

// refresh --------
const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getDividend();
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
const yearChange = async () => {
  document.querySelector("body").classList.add("play", "load");
  param_get.value.CurrentPage = 1;
  await getDividend();
  document.querySelector("body").classList.remove("play", "load");
};

// link edit -------
const status_linkReviewing = computed(
  () => data_get?.value?.linkData?.reviewStatus === "Reviewing"
);
const link_actionBtnName = () => {
  if (status_linkReviewing.value)
    return isReview ? "固定連結審核" : "固定連結審核中";
  return "固定連結";
};
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteDividend"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="toolBox">
    <div class="btnBox">
      <router-link
        :to="{ name: 'DividendLink' }"
        :title="link_actionBtnName()"
        class="btn"
        :class="[link_actionBtnName() === '固定連結' ? 'orange' : 'grayLight']"
      >
        <Icons name="link" />

        {{ link_actionBtnName() }}
      </router-link>

      <router-link
        v-if="!isReview || isSuperManager"
        :to="{ name: 'DividendAdd' }"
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
            <select v-model="param_get.Year" @change="yearChange()">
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
      </div>
    </div>

    <div class="tableListBox">
      <table>
        <thead>
          <tr>
            <th class="year tc">年份</th>
            <th class="w120 tc">除息日</th>
            <th class="w100 tr">現金股利</th>
            <th class="w120 tc">發放日</th>
            <th class="w120 tc">除權日</th>
            <th class="w100 tr">股票股利</th>
            <th class="w120 tc">上市日</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr v-for="item in data_get.infos" :key="item.dividendBackStageId">
              <td class="tc">{{ item.year }}</td>
              <td class="tc">
                {{
                  item.exDividendDate
                    ? dayjs(item.exDividendDate).format("YYYY/MM/DD")
                    : "-"
                }}
              </td>
              <td class="tr">{{ plusZero(item.cashDividend, 2) }}</td>
              <td class="tc">
                {{
                  item.releaseDate
                    ? dayjs(item.releaseDate).format("YYYY/MM/DD")
                    : "-"
                }}
              </td>
              <td class="tc">
                {{
                  item.exRightDate
                    ? dayjs(item.exRightDate).format("YYYY/MM/DD")
                    : "-"
                }}
              </td>
              <td class="tr">{{ plusZero(item.stockDividend, 2) }}</td>
              <td class="tc">
                {{
                  item.listingDate
                    ? dayjs(item.listingDate).format("YYYY/MM/DD")
                    : "-"
                }}
              </td>

              <td>
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'DividendEdit',
                      params: {
                        id: item.dividendBackStageId,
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
                    v-if="
                      !(
                        item.behaviorType === 'Del' &&
                        item.reviewStatus === 'Reviewing'
                      )
                    "
                    title="刪除"
                    class="btn redLight"
                    @click="deleteClick(item.dividendBackStageId)"
                  >
                    <SvgImg name="del"></SvgImg>刪除
                  </button>
                </div>
              </td>
            </tr>
          </template>

          <tr v-else>
            <td colspan="8"><p class="listEmpty">- 無資料 -</p></td>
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
