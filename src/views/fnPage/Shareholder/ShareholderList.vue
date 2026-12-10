<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useShareholderStore } from "@/stores/FnPage/Shareholder";
import { useGeneralStore } from "@/stores/General.js";
import { useCommonData } from "@/stores/common";

import SvgImg from "@/components/Svg.vue";
import Pagination from "@/components/Page.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const store_shareholder = useShareholderStore();
const { param_get, data_get } = storeToRefs(store_shareholder);
const { getShareholder, deleteShareholder, intParamGet } = store_shareholder;

const store_general = useGeneralStore();
const { generalYearRange, showDeleteConfirmAlert } = storeToRefs(store_general);
const { dateTrans, leaveListPage, list_actionBtnName } = store_general;

const store_common = useCommonData();
const { dropdown_shareholderType } = storeToRefs(store_common);
const { getDropdownShareholderType } = store_common;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getShareholder(), getDropdownShareholderType()]);
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamGet();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "Shareholder", param_get.value);
});

// refresh -------
const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getShareholder();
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

// director reelection trans -------
const reelectionTrans = (item) => {
  switch (item) {
    case null:
      return "-";
    case true:
      return "是";
    case false:
      return "否";

    default:
      break;
  }
};

// shareholder meeting type ---
const trans_shareholderType = (type) => {
  const result = dropdown_shareholderType.value?.find(
    (item) => item.value === type
  );

  return result.text_CN;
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
    :Fn_delete="deleteShareholder"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="toolBox">
    <div class="btnBox">
      <router-link
        v-if="!isReview || isSuperManager"
        :to="{ name: 'ShareholderAdd' }"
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
            @click="dropdownChange()"
            class="btn blueLight search"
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
            <th class="year tc">年份</th>
            <th class="time tc">日期</th>
            <th class="year tc">時間</th>
            <th class="w120">類別</th>
            <th class="">會場</th>
            <th class="">地點</th>
            <th class="time tc">最後過戶日</th>
            <th class="tc w100">董事改(輔)選否</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>
        <tbody>
          <template v-if="data_get.infos?.length">
            <tr
              v-for="item in data_get.infos"
              :key="item.shareholderBackStageId"
            >
              <td class="tc">{{ item.year }}</td>
              <td class="nowrap tc">
                {{ !!dateTrans(item.date) ? dateTrans(item.date) : "-" }}
              </td>
              <td class="tc">{{ !!item.time ? item.time : "-" }}</td>
              <td class="">
                {{ trans_shareholderType(item.shareholderNameType) }}
              </td>

              <td class="">{{ !!item.venue_CN ? item.venue_CN : "-" }}</td>
              <td class="nowrap">
                {{ !!item.location_CN ? item.location_CN : "-" }}
              </td>
              <td class="tc nowrap">
                {{
                  !!dateTrans(item.lastTransferDate)
                    ? dateTrans(item.lastTransferDate)
                    : "-"
                }}
              </td>
              <td class="tc">
                {{ reelectionTrans(item.isDirectorReelection) }}
              </td>
              <td>
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'ShareholderEdit',
                      params: { id: item.shareholderBackStageId },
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
                    @click="deleteClick(item.shareholderBackStageId)"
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
<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

// .Card {
//   min-width: 1200px;

//   @include rwd767 {
//     min-width: 1000px;
//   }
// }
</style>
