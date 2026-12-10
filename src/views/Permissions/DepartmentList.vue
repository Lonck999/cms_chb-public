<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useCommonData } from "@/stores/Common";
import { useDepartmentData } from "@/stores/Department";
import { useGeneralStore } from "@/stores/General.js";

import SvgImg from "@/components/Svg.vue";
import Page from "@/components/Page.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const store_common = useCommonData();
const { dropdown_permission } = storeToRefs(store_common);
const { getDropdownPermission } = store_common;

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const { leaveListPage } = store_general;

const store_department = useDepartmentData();
const { param_get, data_get } = storeToRefs(store_department);
const { getDepartment, intParamGet, putDepartmentEnable, deleteDepartment } =
  store_department;

const isReview = JSON.parse(localStorage.getItem("isReview"));
const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getDepartment(), getDropdownPermission()]);

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamGet();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "Department", param_get.value);
});

const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getDepartment();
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
  if (id == 0) return "-";
  const idName = dropdown_permission.value.infos?.find((item) => {
    return id == item.value;
  });
  return idName?.text;
};

// delete lightbox -------
const deletedId = ref(null);
const deleteClick = (id) => {
  deletedId.value = id;
  showDeleteConfirmAlert.value = true;
};

// status toggle -------
const statusToggle = async (item) => {
  const res = await putDepartmentEnable(item.departmentId);

  if (res.data.status) item.isEnable = !item.isEnable;
};
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteDepartment"
    :Fn_refresh="refresh"
  />

  <div class="toolBox">
    <div class="btnBox">
      <router-link
        :to="{ name: 'DepartmentAdd' }"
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
            @click="refresh()"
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
            <th>單位</th>
            <th>所屬群組</th>
            <th class="operationBlock one">狀態切換</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="!!data_get.infos?.length">
            <tr v-for="item in data_get.infos" :key="item.departmentId">
              <th>{{ item.departmentName }}</th>

              <th>{{ idTrans(item.permissionId) }}</th>

              <th>
                <div class="btnBox">
                  <button
                    :title="item.isEnable ? '啟用中' : '停用中'"
                    class="btn"
                    :class="item.isEnable ? 'greenLight' : 'redLight'"
                    @click="statusToggle(item)"
                  >
                    <SvgImg :name="item.isEnable ? 'check' : 'stop'" />
                    {{ item.isEnable ? "啟用中" : "停用中" }}
                  </button>
                </div>
              </th>
              <td>
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'DepartmentEdit',
                      params: { id: item.departmentId },
                    }"
                    title="編輯"
                    class="btn orgLight"
                  >
                    <SvgImg name="edit"></SvgImg>編輯
                  </router-link>
                  <router-link
                    to=""
                    title="刪除"
                    class="btn redLight"
                    @click="deleteClick(item.departmentId)"
                  >
                    <SvgImg name="del"></SvgImg>刪除
                  </router-link>
                </div>
              </td>
            </tr>
          </template>

          <tr v-else>
            <td class="tc" colspan="4">- 無子分頁 -</td>
          </tr>
        </tbody>
      </table>
    </div>

    <Page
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
