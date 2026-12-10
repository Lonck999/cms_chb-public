<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useCategoryStore } from "@/stores/FnPage/Category";

import { useGeneralStore } from "@/stores/General.js";

import SvgImg from "@/components/Svg.vue";
import Icons from "@/components/icons/Icons.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const props = defineProps({
  ParameterType: String,
  routeHead: String,
  backToList: String,
});

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const { leaveListPage, list_actionBtnName } = store_general;

const store_category = useCategoryStore();
const { param_get, data_get } = storeToRefs(store_category);
const { getCategory, deleteCategory, intParamGet } = store_category;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;
  else {
    param_get.value.ParameterType = props.ParameterType;
  }

  document.querySelector("body").classList.add("play", "load");
  await Promise.all([getCategory()]);
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamGet();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, props.routeHead, param_get.value);
});

async function refresh() {
  document.querySelector("body").classList.add("play", "load");
  await getCategory();
  document.querySelector("body").classList.remove("play", "load");
}

// delete -------
const deletedId = ref(null);
const deleteClick = (id) => {
  deletedId.value = id;
  showDeleteConfirmAlert.value = true;
};

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));

// special -------
const showColor = computed(() => {
  if (
    props.routeHead === "CompanyFormType" ||
    props.routeHead === "CompanyRuleType"
  )
    return false;
  else return true;
});
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_param2="ParameterType"
    :Fn_delete="deleteCategory"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="toolBox">
    <div class="btnBox">
      <router-link
        :to="{ name: `${routeHead}Add` }"
        title="新增"
        class="btn green"
      >
        <Icons name="add" />
        新增
      </router-link>
    </div>
  </div>

  <div v-if="data_get.status" class="Card">
    <div class="tableListBox">
      <table>
        <thead>
          <tr>
            <th class="">分類中文</th>
            <th class="">分類英文</th>
            <th v-if="showColor" class="tc">分類顏色</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr v-for="item in data_get.infos" :key="item.csrBackStageId">
              <!-- <pre>{{ item }}</pre> -->
              <td>{{ item.parameterName_CN }}</td>
              <td>{{ item.parameterName_ENG }}</td>
              <td v-if="showColor" class="tc">
                {{ item.colorCode ? item.colorCode : "-" }}
              </td>
              <td>
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: `${routeHead}Edit`,
                      params: { id: item.dropDownParameterId },
                    }"
                    title="編輯"
                    class="btn"
                    :class="[
                      list_actionBtnName(isReview, item.reviewStatus) === '編輯'
                        ? 'orgLight'
                        : 'grayLight',
                    ]"
                  >
                    <Icons name="review" />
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
                    @click="deleteClick(item.dropDownParameterId)"
                  >
                    <Icons name="delete_circle" />

                    刪除
                  </button>
                </div>
              </td>
            </tr>
          </template>

          <tr v-else>
            <td colspan="4"><p class="listEmpty">- 無資料 -</p></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="btnBox editBtn">
      <router-link
        :to="{ name: backToList }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" src="@/assets/style/searchBox.scss" scoped></style>
<style lang="scss" scoped></style>
