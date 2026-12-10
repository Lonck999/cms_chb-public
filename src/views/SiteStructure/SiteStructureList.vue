<script setup>
import { ref, computed, onMounted, onUnmounted, watchEffect } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useStructure } from "@/stores/Structure";
import { useCommonData } from "@/stores/common";
import { useGeneralStore } from "@/stores/General.js";
// import { useMenuData } from "@/stores/Menu";

import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import Icons from "@/components/icons/Icons.vue";
import SvgImg from "@/components/Svg.vue";

// import { Draggable } from "@he-tree/vue";
// import "@he-tree/vue/style/default.css";

// ---
const store_common = useCommonData();
const { dropdown_unit } = storeToRefs(store_common);
const { getDropdownUnit } = store_common;

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const { leaveListPage, list_actionBtnName, sort_actionBtnName } = store_general;

const store_structure = useStructure();
const { param_get, data_get } = storeToRefs(store_structure);
const { getUnit, deleteUnit, putUnitSort, intParamGet } = store_structure;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  document.querySelector("body").classList.add("play", "load");

  await Promise.all([getDropdownUnit(), getUnit()]);
  dropdownInitial();

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamGet();
  // store_common.$reset();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "SiteStructure", param_get.value);
});

// refresh -------
const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getUnit();
  document.querySelector("body").classList.remove("play", "load");
};

// -------
const lvDropdown = ref([]);
const currentLv = ref(0);
function dropdownInitial() {
  const unitParentId = param_get.value.unitParentId;
  const unitId = param_get.value.unitId;
  currentLv.value = unitId;
  dropdownSort(unitParentId, unitId);
}

// Recursion
function dropdownSort(parentId, unitId) {
  const currentUnitId = param_get.value.unitId;
  const lvZ = dropdown_unit.value?.infos.filter(
    (item) => item.parentId === parentId && item.value !== currentUnitId
  );
  lvZ.sort((a, b) => a.sort - b.sort); // 排序 -------
  lvDropdown.value.unshift({
    data: lvZ,
    current: unitId === currentUnitId ? 0 : unitId,
  });

  const lvY = dropdown_unit.value.infos.find((item) => item.value === parentId);

  if (!lvY) return;
  dropdownSort(lvY.parentId, lvY.value);
}

const lvChange = async (unitId, index) => {
  const selectedId = Number(unitId);
  lvDropdown.value.splice(index + 1);

  if (!selectedId) {
    index === 0
      ? (param_get.value.unitParentId = 0)
      : (param_get.value.unitParentId = lvDropdown.value[index - 1].current);
  } else {
    param_get.value.unitParentId = selectedId;

    // add child dropdown
    const child = dropdown_unit.value.infos.filter(
      (item) => item.parentId === selectedId
    );

    // lvDropdown.value.length < 2, 限定兩層 ---
    if (!!child.length && lvDropdown.value.length < 2) {
      child.sort((a, b) => a.sort - b.sort);
      lvDropdown.value.push({ data: child, current: 0 });
    }
  }

  document.querySelector("body").classList.add("play", "load");
  await getUnit();
  document.querySelector("body").classList.remove("play", "load");
};

// 子頁設定 -------
const childPageSetting = async (unitId) => {
  lvDropdown.value.at(-1).current = unitId;
  lvChange(unitId, lvDropdown.value.length - 1);
};

// 刪除跳窗 -------
const deletedId = ref(null);
const deleteClick = (id) => {
  deletedId.value = id;
  showDeleteConfirmAlert.value = true;
};

// // Drag & Drop -------
// const dragID = ref(0);
// const sort = async () => {
//   const newSort = data_get.value.infos.map((e) => {
//     return e.unitBackStageId;
//   });

//   dragID.value++; // strange -------

//   document.querySelector("body").classList.add("play", "load");
//   await putUnitSort(newSort);
//   await getDropdownUnit();
//   lvDropdown.value = [];
//   dropdownInitial();
//   document.querySelector("body").classList.remove("play", "load");
// };

// // general function -------
// function imgInitial(src) {
//   if (src === "PresetPhoto" || !src) return "";
//   return src;
// }

// 審核相關
const isReview = JSON.parse(localStorage.getItem("isReview"));
const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));
const status_sortReviewing = computed(
  () => data_get?.value?.sortData?.reviewStatus === "Reviewing"
);
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteUnit"
    :Fn_refresh="refresh"
  />

  <div class="toolBox" v-if="data_get.status">
    <div class="btnBox">
      <router-link
        :to="{ name: 'SiteStructureSort' }"
        :title="sort_actionBtnName(isReview, status_sortReviewing)"
        class="btn"
        :class="[
          sort_actionBtnName(isReview, status_sortReviewing) === '排序'
            ? 'blue'
            : 'grayLight',
        ]"
      >
        <Icons name="sort" />

        {{ sort_actionBtnName(isReview, status_sortReviewing) }}
      </router-link>

      <router-link
        v-if="!isReview || isSuperManager"
        :to="{ name: 'SiteStructureAdd' }"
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
        <template v-for="(lv, index) in lvDropdown" :key="lv">
          <div class="selectBox">
            <span class="sTitle">第{{ index + 1 }}層分類</span>
            <label>
              <select
                v-model="lv.current"
                @change="lvChange($event.target.value, index)"
              >
                <option :value="0">本層</option>
                <option
                  v-for="item in lv.data"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.text_CN }}
                </option>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </template>
      </div>
    </div>

    <div class="tableListBox">
      <table>
        <thead>
          <tr>
            <th class="img">單元形象圖</th>
            <th class="">單元名稱</th>
            <th class="tc">子頁數量</th>
            <th class="operationBlock three">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr v-for="item in data_get.infos" :key="item.unitBackStageId">
              <td class="img">
                <p>
                  <img
                    v-if="item.unitImageFile.filePath"
                    v-src="item.unitImageFile.filePath"
                  />
                </p>
              </td>

              <td class="">{{ item.unitName_CN }}</td>
              <td class="tc">{{ item.subCount }}</td>

              <td class="">
                <div class="btnBox">
                  <router-link
                    v-show="!!item.subCount"
                    to=""
                    title="子頁設定"
                    class="btn blueLight"
                    @click="childPageSetting(item.unitId)"
                  >
                    <SvgImg name="setting"></SvgImg>子頁設定
                  </router-link>

                  <router-link
                    :to="{
                      name: 'SiteStructureEdit',
                      params: { id: item.unitBackStageId },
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
                    @click="deleteClick(item.unitBackStageId)"
                  >
                    <SvgImg name="del"></SvgImg>刪除
                  </button>
                </div>
              </td>
            </tr>
          </template>

          <tr v-else>
            <td colspan="5"><p class="listEmpty">- 無資料 -</p></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" src="@/assets/style/searchBox.scss" scoped></style>
<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

.Card {
  .sortTable {
    :deep(.vtlist) {
      .tree-node {
        border: none;
        .tree-node-inner {
          > * {
            border-bottom: 1px dotted var(--mainColorGrayDDDToDeepLight);
          }
        }
      }
    }

    .list {
      .img {
        p > img {
          object-fit: cover;
          object-position: center;
          width: 100%;
          height: 100%;
        }
      }
    }
  }
}
</style>
