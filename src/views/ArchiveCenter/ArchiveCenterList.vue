<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";

import { useArchiveStore } from "@/stores/ArchiveCenter";
import { useGeneralStore } from "@/stores/General.js";

import SvgImg from "@/components/Svg.vue";
import Icons from "@/components/icons/Icons.vue";

import Pagination from "@/components/Page.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const store_general = useGeneralStore();
const { generalYearRange, showDeleteConfirmAlert } = storeToRefs(store_general);
const { quarterTrans, leaveListPage, list_actionBtnName, sort_actionBtnName } =
  store_general;

const store_archiveCenter = useArchiveStore();
const { param_get, data_get } = storeToRefs(store_archiveCenter);
const { getArchive, deleteArchive, intParamGet } = store_archiveCenter;

const isReview = JSON.parse(localStorage.getItem("isReview"));
const isSuperManager = JSON.parse(localStorage.getItem("isSuperManager"));
const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) param_get.value = sessionParam;

  document.querySelector("body").classList.add("play", "load");
  await getArchive();
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  intParamGet();
  data_get.value = { status: true };
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "ArchiveCenter", param_get.value);
});

// dropdown change -------
const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getArchive();
  document.querySelector("body").classList.remove("play", "load");
};

// delete -------
const deletedId = ref(null);
const deleteClick = (id) => {
  deletedId.value = id;
  showDeleteConfirmAlert.value = true;
};

// Clipboard -------
const copyClick = (source) => {
  if (source.archiveCenterFile?.filePath) {
    navigator.clipboard.writeText(source.archiveCenterFile.filePath);
  } else {
    navigator.clipboard.writeText(source.archiveCenterReviewFile.filePath);
  }

  source.copied = true;
  setTimeout(() => {
    source.copied = false;
  }, 1000);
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
    :Fn_delete="deleteArchive"
    :Fn_refresh="refresh"
  />

  <div v-if="data_get.status" class="toolBox">
    <div class="btnBox">
      <router-link
        v-if="!isReview || isSuperManager"
        :to="{ name: 'ArchiveCenterAdd' }"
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
            <th class="">檔名</th>
            <th class="">備註</th>
            <th class="operationBlock three">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_get.infos?.length">
            <tr v-for="item in data_get.infos" :key="item.archiveCenterId">
              <td class="word_breakAll">
                {{
                  item.archiveCenterReviewFile?.fileName
                    ? item.archiveCenterReviewFile.fileName
                    : item.archiveCenterFile?.fileName
                }}
              </td>
              <td class="word_breakAll">
                {{
                  item.archiveCenterReviewFile?.remark
                    ? item.archiveCenterReviewFile.remark
                    : item.archiveCenterFile?.remark
                }}
              </td>

              <td>
                <div class="btnBox">
                  <button
                    v-if="item.reviewStatus === 'ReviewSuccess' || item.reviewStatus === 'ReviewFailed' "
                    title="複製連結"
                    class="btn blueLight copyBtn"
                    @click="copyClick(item)"
                  >
                    <Icons :class="{ focus: !item.copied }" name="copy" />
                    <Icons :class="{ focus: item.copied }" name="copied" />
                  </button>

                  <router-link
                    :to="{
                      name: 'ArchiveCenterEdit',
                      params: { id: item.archiveCenterId },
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
                    @click="deleteClick(item.archiveCenterId)"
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
