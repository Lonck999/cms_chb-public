<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import SvgImg from "@/components/Svg.vue";
import Pagination from "@/components/Page.vue";
import ErrorCard from "@/components/ErrorCard.vue";

import { useMemberData } from "@/stores/Member";
import { useCommonData } from "@/stores/Common";

const store_member = useMemberData();
const { param_get, data_get } = storeToRefs(store_member);
const { getMember, intParamGet } = store_member;

const store_common = useCommonData();
const { dropdown_permission } = storeToRefs(store_common);
const { getDropdownPermission } = store_common;

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getMember(), getDropdownPermission()]);
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamGet();
});

const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getMember();
  document.querySelector("body").classList.remove("play", "load");
};

// 權限相關
const menuInfo = JSON.parse(localStorage.getItem("menuInfo"));
const routeLimit = computed(() => {
  const unit = menuInfo.find((item) => {
    return item.menuId =REDACTED;
  });
  const sub = unit?.subMenus.find((e) => {
    return e.menuId =REDACTED;
  });
  return sub;
});

// 群組轉換
const idTrans = (id) => {
  if (!id) return "-";

  const idName = dropdown_permission.value.infos.find(
    (item) => id === item.value
  );
  return idName?.text;
};

// dropdown -------
const dropdownChange = async () => {
  param_get.value.CurrentPage = 1;
  refresh();
};
</script>

<template>
  <div v-if="data_get.status" class="Card">
    <div class="searchBox">
      <div class="condition">
        <label class="textType">
          <span class="sTitle">關鍵字</span>
          <input
            type="text"
            placeholder="請輸入關鍵字"
            v-model="param_get.Keyword"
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
      <table class="nowrap">
        <thead>
          <tr>
            <th>姓名</th>
            <th>帳號</th>
            <th>所屬群組</th>
            <th>Email</th>
            <!-- <th class="operationBlock one">狀態切換</th>
            <th class="operationBlock two">操作</th> -->
          </tr>
        </thead>

        <tbody>
          <template v-if="!!data_get.infos?.length">
            <tr v-for="item in data_get.infos" :key="item.memberId">
              <td>{{ item.memberName }}</td>
              <td>{{ item.memberAccount }}</td>
              <td>{{ idTrans(item.permissionId) }}</td>
              <td>{{ item.memberEmail }}</td>
            </tr>
          </template>

          <tr v-else>
            <td class="tc" colspan="4">- 無子分頁 -</td>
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
