<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";

import { useStructure } from "@/stores/Structure";
import { useCommonData } from "@/stores/common";
import { useGeneralStore } from "@/stores/General";
import { useReVersionStore } from "@/stores/ReVersion";
import { useReviewData } from "@/stores/Review";

import CalloutReview from "@/components/callout/CalloutReview.vue";
import ConfirmLightBox from "@/components/ConfirmLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import Icons from "@/components/icons/Icons.vue";
import LightBox from "@/components/LightBox.vue";
import ReviewBoxSort from "@/components/review/ReviewBoxSort.vue";
import SvgImg from "@/components/Svg.vue";

import DD from "vuedraggable";

const router = useRouter();

const store_common = useCommonData();
const { dropdown_unit } = storeToRefs(store_common);
const { getDropdownUnit } = store_common;

const store_general = useGeneralStore();
const { showConfirmLightBox } = storeToRefs(store_general);
const { leaveSettingPage, edit_actionBtnName } = store_general;

const store_structure = useStructure();
const { param_get, data_get, param_sort } = storeToRefs(store_structure);
const { getUnit, putSortUnit, intParamGet } = store_structure;

const session_param_get = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (session_param_get) param_get.value = session_param_get;

  document.querySelector("body").classList.add("play", "load");

  param_get.value.IsPage = false;
  await Promise.all([getDropdownUnit(), getUnit()]);
  dropdownInitial();
  dataTrans();
  await getUnit();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  if (data_get.value?.sortData?.reviewStatus === "Reviewing") {
    param_get.value.Category = data_get.value.sortData.filterCriteriaOne;
  } else if (session_param_get) {
    param_get.value.Category = session_param_get.Category;
  }
}

onUnmounted(() => {
  intParamGet();
  intParamPostReview();
  intParamReSort();

  data_get.value = { status: true };
  sessionStorage.removeItem("previous_page");
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "SiteStructure");
});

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

// sort -------
const sort = () => {};

// submit -------
const sortSubmit = async () => {
  if (status_reviewing.value) return;
  document.querySelector("body").classList.add("play", "save");

  sortDataTrans();

  const { data } = await putSortUnit();
  if (!data.status) {
    put_errorMessage.value = data.errorMessage;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "SiteStructureList" });

  document.querySelector("body").classList.remove("play", "save");
};

function sortDataTrans() {
  data_get.value.infos.forEach((item, itemIndex) => {
    const target = {
      backStageId: item.unitBackStageId,
      sort: itemIndex + 1,
    };

    param_sort.value.sortDataList[itemIndex] = { ...target };
  });

  param_sort.value.unitParentId = param_get.value.unitParentId;
}

const reviewSubmit = async () => {
  document.querySelector("body").classList.add("play", "save");

  param_postReview.value.reviewList[0].reviewBackStageId = 0;
  param_postReview.value.reviewList[0].isSortReview = true;

  const res = await postReviewUnit();

  previousPage
    ? router.push({ name: "ReviewSet" })
    : router.push({ name: "SiteStructureList" });
  document.querySelector("body").classList.remove("play", "save");
};

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const previousPage = sessionStorage.getItem("previous_page");

const store_review = useReviewData();
const { param_postReview } = storeToRefs(store_review);
const { postReviewUnit, intParamPostReview } = store_review;
const userDepartment = JSON.parse(localStorage.getItem("departmentCode"));

const reviewState = computed(
  () =>
    isReview &&
    data_get.value?.sortData?.reviewStatus === "Reviewing" &&
    (isSuperManager ||
      userDepartment === data_get.value.info?.departmentCode ||
      !data_get.value.info?.departmentCode)
);

const status_reviewing = computed(
  () =>
    data_get?.value?.sortData?.reviewStatus === "Reviewing" ||
    (isReview && !isSuperManager)
);

// re version ------
const store_reVersion = useReVersionStore();
const { param_reSort } = storeToRefs(store_reVersion);
const { reSortUnit, intParamReSort } = store_reVersion;

const editReviewFailed = computed(
  () =>
    data_get.value?.sortData?.behaviorType === "Edit" &&
    data_get.value?.sortData?.reviewStatus === "ReviewFailed"
);

const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));
const reVerPermission = computed(() => {
  if (isSuperManager) return true;
  else if (isReview) return false;
  else return true;
});

const reVerSort = () => {
  showConfirmLightBox.value = true;

  param_reSort.value.filterCriteriaOne =
    data_get.value.sortData.filterCriteriaOne;
};
</script>

<template>
  <ConfirmLightBox
    :Fn_confirm="reSortUnit"
    :Fn_param1="param_reSort"
    nextRouteName="SiteStructureList"
  >
    <template #title>是否恢復成線上版本?</template>
    <template #text>恢復後，現有資料將無法恢復</template>
  </ConfirmLightBox>

  <LightBox name="warnLightBox" :lightShow="showLightBox">
    <template #sayTitle>{{ put_errorMessage }}</template>

    <template #btnBox>
      <div class="btnBox">
        <router-link
          to=""
          title="關閉"
          class="btn grayLight"
          @click="showLightBox = false"
        >
          <SvgImg name="del"></SvgImg>關閉
        </router-link>
      </div>
    </template>
  </LightBox>

  <div
    v-if="data_get.status"
    class="Card"
    :class="{ noEdit: status_reviewing }"
  >
    <CalloutReview
      class="col-lg-12 mb-1d5rem"
      :frontHasData="data_get?.sortData?.reviewStatus === 'ReviewSuccess'"
      :isReview="isReview"
      :reviewInfo="data_get.sortData"
    />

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
        <!-- <div class="selectBox">
          <span class="sTitle">分類</span>
          <label>
            <select v-model="param_get.Category" @change="refresh()">
              <option value="">全部</option>
              <option
                v-for="category in dropdown_unit"
                :key="category.value"
                :value="category.value"
              >
                {{ category.text_CN }}
              </option>
            </select>

            <Icons name="rightArrow" />
          </label>
        </div> -->

        <!-- <p v-show="statusText" class="c_remind">{{ statusText }}</p> -->
      </div>
    </div>

    <div class="tableListBox mb-1d5rem">
      <table>
        <thead>
          <tr>
            <th class="w-1rem"></th>
            <th class="img">單元形象圖</th>
            <th class="">單元名稱</th>
            <th class="tc">子頁數量</th>
          </tr>
        </thead>

        <template v-if="data_get.infos?.length">
          <DD
            v-model="data_get.infos"
            group="list"
            handle=".dragSpotBox"
            item-key="unitSort"
            tag="tbody"
            :animation="100"
            :force-fallback="true"
            :scroll-sensitivity="2000"
            :disabled="status_reviewing"
            @change="sort()"
          >
            <template #item="{ element: item }">
              <tr>
                <td :class="{ dragSpotBox: !status_reviewing }">
                  <Icons name="spots" class="dragSpot" />
                </td>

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
              </tr>
            </template>
          </DD>
        </template>

        <tbody v-else>
          <tr>
            <td colspan="5">
              <p class="listEmpty">- 無資料 -</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ReviewBoxSort
      v-if="reviewState"
      class="mb-1d5rem"
      @formSubmit="reviewSubmit()"
    />

    <div class="btnBox editBtn">
      <button
        v-if="editReviewFailed && reVerPermission"
        title="恢復成線上版"
        class="btn blueLight"
        @click="reVerSort()"
      >
        <SvgImg name="return"></SvgImg>恢復成線上版
      </button>

      <button
        v-if="
          edit_actionBtnName(
            reviewState,
            data_get?.sortData?.reviewStatus,
            isSuperManager,
            isReview
          )
        "
        class="btn green save"
        form="reviewBoxSort"
        :title="
          edit_actionBtnName(
            reviewState,
            data_get?.sortData?.reviewStatus,
            isSuperManager
          )
        "
        :type="status_reviewing ? 'submit' : 'button'"
        @click="sortSubmit()"
      >
        <SvgImg name="upload" />
        {{
          edit_actionBtnName(
            reviewState,
            data_get?.sortData?.reviewStatus,
            isSuperManager
          )
        }}
      </button>

      <router-link
        :to="{ name: 'SiteStructureList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" src="@/assets/style/searchBox.scss" scoped />
<style lang="scss" scoped>
.sortable-drag {
  // transform: rotate(5deg);
  // transition: transform 0.2s;
}
.sortable-ghost {
  position: relative;
}
.sortable-ghost::after {
  content: "";
  position: absolute;
  inset: 0 0 0 0;
  background-color: rgba(#eee, 0.9);
  // border-radius: 0.5rem;
}

.dragSpotBox {
  cursor: move;
}
.dragSpot {
  width: 0.5rem;
  color: currentColor;
}

.btnBox.editBtn {
  padding: 0;
}
</style>
