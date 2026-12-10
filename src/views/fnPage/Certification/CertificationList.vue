<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useCertification } from "@/stores/FnPage/Certification";
import { useGeneralStore } from "@/stores/General.js";

import SvgImg from "@/components/Svg.vue";
import Icons from "@/components/icons/Icons.vue";
import Pagination from "@/components/Page.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const store_certification = useCertification();
const { param_get, data_get } = storeToRefs(store_certification);
const { getCertification, deleteCertification, intParamGet } =
  store_certification;

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const { leaveListPage, list_actionBtnName, sort_actionBtnName } = store_general;

const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  document.querySelector("body").classList.add("play", "load");
  await getCertification();

  document.querySelector("body").classList.remove("play", "load");
});

async function refresh() {
  document.querySelector("body").classList.add("play", "load");
  await getCertification();
  document.querySelector("body").classList.remove("play", "load");
}

onUnmounted(() => {
  intParamGet();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "Certification", param_get.value);
});

// delete -------
const deletedId = ref(null);
const deleteClick = (id) => {
  deletedId.value = id;
  showDeleteConfirmAlert.value = true;
};

// 審核 -------
const isReview = JSON.parse(localStorage.getItem("isReview"));
const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));
const status_sortReviewing = computed(
  () => data_get?.value?.sortData?.reviewStatus === "Reviewing"
);

// dropdown -------
const dropdownChange = async () => {
  param_get.value.CurrentPage = 1;
  refresh();
};
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteCertification"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="toolBox">
    <div class="btnBox">
      <router-link
        :to="{ name: 'CertificationSort' }"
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
        :to="{ name: 'CertificationAdd' }"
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
            <th class="">標題</th>
            <th class="">副標</th>
            <th class="tc">中文版檔案</th>
            <th class="tc">英文版檔案</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr
              v-for="item in data_get.infos"
              :key="item.certificationBackStageId"
            >
              <td class="">{{ item.title_CN }}</td>
              <td class="">{{ item.subTitle_CN }}</td>
              <td>
                <div v-if="item.file_CN" class="imgBox">
                  <img
                    src="@/assets/images/icon/tree_check.svg"
                    alt="check mark"
                  />
                </div>
              </td>
              <td>
                <div v-if="item.file_ENG" class="imgBox">
                  <img
                    src="@/assets/images/icon/tree_check.svg"
                    alt="check mark"
                  />
                </div>
              </td>
              <td>
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'CertificationEdit',
                      params: { id: item.certificationBackStageId },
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
                    @click="deleteClick(item.certificationBackStageId)"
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
