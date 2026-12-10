<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { usePermissionData } from "@/stores/Permission";
import { useGeneralStore } from "@/stores/General.js";

import SvgImg from "@/components/Svg.vue";
import Pagination from "@/components/Page.vue";

import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const store = usePermissionData();
const { param_get, data_get } = storeToRefs(store);
const { getPermission, deletePermission, intParamGet } = store;

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const { leaveListPage } = store_general;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;
  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getPermission()]);
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamGet();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "Group", param_get.value);
});

const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getPermission();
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

// 刪除跳窗 -------
const deletedId = ref(null);
const deleteClick = (id) => {
  deletedId.value = id;
  showDeleteConfirmAlert.value = true;
};

// dropdown -------
const dropdownChange = async () => {
  param_get.value.CurrentPage = 1;
  refresh();
};
</script>

<template>
  <div class="toolBox">
    <div class="btnBox">
      <router-link :to="{ name: 'GroupAdd' }" title="新增" class="btn green">
        <SvgImg name="add"></SvgImg>新增
      </router-link>
    </div>
  </div>

  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deletePermission"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="Card">
    <div class="searchBox">
      <div class="condition">
        <label class="textType">
          <span class="sTitle">群組名關鍵字</span>
          <input
            type="text"
            placeholder="請輸入關鍵字"
            v-model="param_get.keyword"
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
      <table class="GroupListTable">
        <thead>
          <tr>
            <th>群組名稱</th>
            <th>備註</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="!!data_get.infos?.length">
            <tr v-for="(item, i) in data_get?.infos" :key="i">
              <td>{{ item.permissionName }}</td>
              <td>
                {{ item.remark }}
                <template v-if="item.remark == ''">-</template>
              </td>
              <td>
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'GroupEdit',
                      params: { id: item.permissionId },
                    }"
                    title="編輯"
                    class="btn orgLight"
                  >
                    <!-- v-if="routeLimit?.isUpdate" -->
                    <SvgImg name="edit"></SvgImg>編輯
                  </router-link>
                  <router-link
                    to=""
                    title="刪除"
                    class="btn redLight"
                    @click="deleteClick(item.permissionId)"
                  >
                    <!-- v-if="routeLimit?.isDelete" -->
                    <SvgImg name="del"></SvgImg>刪除
                  </router-link>
                </div>
              </td>
            </tr>
          </template>

          <tr v-else>
            <td class="tc" colspan="5">- 無子分頁 -</td>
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
