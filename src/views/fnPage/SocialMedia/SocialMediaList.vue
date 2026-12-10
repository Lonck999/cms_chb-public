<script setup>
import { onMounted, onUnmounted, ref, computed } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave } from "vue-router";
import { useCloned } from "@vueuse/core";

import SvgImg from "@/components/Svg.vue";
import DeleteLightBox from "@/components/DeleteLightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";
import Icons from "@/components/icons/Icons.vue";

import { useCommonData } from "@/stores/common";
import { useGeneralStore } from "@/stores/General.js";
import { useSocialMediaStore } from "@/stores/FnPage/SocialMedia";

import dayjs from "dayjs";
// import { Draggable } from "@he-tree/vue";
// import "@he-tree/vue/style/default.css";

const store_common = useCommonData();
const { dropdown_socialMediaType } = storeToRefs(store_common);
const { getSocialMediaType } = store_common;

const store_general = useGeneralStore();
const { showDeleteConfirmAlert } = storeToRefs(store_general);
const { leaveListPage, list_actionBtnName, sort_actionBtnName } = store_general;

const store_socialMedia = useSocialMediaStore();
const {} = storeToRefs(store_socialMedia);
const {
  getSocialMedia,
  deleteSocialMedia,
  int_param_get,
  putSocialMediaSort,
  putSocialMediaTop,
} = store_socialMedia;

const { cloned: param_getTop, sync: intParamGetTop } = useCloned(int_param_get);
const { cloned: param_getBottom, sync: intParamGetNormal } =
  useCloned(int_param_get);

param_getTop.value.isTop = true;
param_getBottom.value.isTop = false;

const data_getTop = ref({});
const data_getBottom = ref({});
const getData = async () => {
  await Promise.all([
    getSocialMedia(param_getTop.value, data_getTop.value),
    getSocialMedia(param_getBottom.value, data_getBottom.value),
  ]);
  dataTrans();
};

function dataTrans() {
  if (!data_getBottom.value?.info) return;
  data_getTop.value.infos.forEach((item) => {
    if (!item.link) return;
    item.link = urlTrans(item.link);
  });

  data_getBottom.value.infos.forEach((item) => {
    if (!item.link) return;
    item.link = urlTrans(item.link);
  });
}

function urlTrans(URL) {
  const youtubeID = URL.split("/").at(-1).split("=").at(-1);
  return "https://img.youtube.com/vi/" + youtubeID + "/0.jpg";
}

// -------
const sessionParam = JSON.parse(sessionStorage.getItem("param-get"));

onMounted(async () => {
  if (sessionParam) {
    param_getTop.value = sessionParam.param_getTop;
    param_getBottom.value = sessionParam.param_getBottom;
  }

  document.querySelector("body").classList.add("play", "load");

  await Promise.all([getSocialMediaType(), getData()]);

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveListPage(to, "SocialMedia", {
    param_getTop: param_getTop.value,
    param_getBottom: param_getBottom.value,
  });
});

// refresh -------
const refresh = async () => {
  document.querySelector("body").classList.add("play", "load");
  await getData();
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
const status_sortReviewing = computed(
  () => data_getBottom?.value?.sortData?.reviewStatus === "Reviewing"
);

// Drag & Drop -------
const dragID = ref(0);
const sort = async () => {
  dragID.value++; // strange -------
  const newSort = data_getBottom.value.infos.map(
    (e) => e.socialMediaBackStageId
  );

  document.querySelector("body").classList.add("play", "load");
  await putSocialMediaSort(newSort);
  // await getData();
  document.querySelector("body").classList.remove("play", "load");
};

// isTop change -------
const topChange = async (backstageID) => {
  document.querySelector("body").classList.add("play", "load");
  await putSocialMediaTop(backstageID);
  await getData();
  document.querySelector("body").classList.remove("play", "load");
};

// type trans -------
const mediaType = (ID) => {
  const target = dropdown_socialMediaType.value.find(
    (item) => item.value === ID
  );

  if (target) return target.text_CN;
  else return "-";
};
</script>

<template>
  <DeleteLightBox
    :Fn_param1="deletedId"
    :Fn_delete="deleteSocialMedia"
    :Fn_refresh="refresh"
  />

  <div v-if="data_getTop.status" class="toolBox">
    <div class="btnBox">
      <router-link
        :to="{ name: 'SocialMediaSort' }"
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
        :to="{ name: 'SocialMediaAdd' }"
        title="新增"
        class="btn green"
      >
        <SvgImg name="add"></SvgImg>新增
      </router-link>
    </div>
  </div>

  <div v-if="data_getTop.status" class="Card">
    <div class="tableListBox mb-2d5rem">
      <h3 class="tableTitle">置頂影音</h3>

      <table>
        <thead>
          <tr>
            <th class="single tc">置頂</th>
            <th class="w120 tc">日期</th>
            <th class="w120 tc">分類</th>
            <th class="img">縮圖</th>
            <th class="grow">標題</th>
            <th class="operationBlock two">操作</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="item in data_getTop.infos"
            :key="item.socialMediaBackStageId"
          >
            <td class="single tc">
              <div class="RCBox">
                <div class="box">
                  <label @change="topChange(item.socialMediaBackStageId)">
                    <input v-model="item.isTop" type="checkbox" />
                    <b class="mc"></b>
                  </label>
                </div>
              </div>
            </td>
            <td class="tc">
              {{ item.date ? dayjs(item.date).format("YYYY/MM/DD") : "-" }}
            </td>
            <td class="tc">{{ mediaType(item.socialMediaTypeId) }}</td>
            <td class="img">
              <p><img :src="item.link" alt="youtube thumbnail" /></p>
            </td>
            <td class="">{{ item.title_CN }}</td>

            <td>
              <div class="btnBox">
                <router-link
                  :to="{
                    name: 'SocialMediaEdit',
                    params: {
                      id: item.socialMediaBackStageId,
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
                  v-if="item.behaviorType !== 'Del'"
                  title="刪除"
                  class="btn redLight"
                  @click="deletedId = item.socialMediaBackStageId"
                >
                  <SvgImg name="del"></SvgImg>刪除
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-if="!data_getTop.infos?.length" class="listEmpty">- 無資料 -</p>
      <p class="remind_text">置頂影音至多三筆</p>
    </div>

    <div class="searchBox">
      <div class="condition">
        <label class="textType">
          <span class="sTitle">單元名稱關鍵字</span>
          <input
            type="text"
            v-model="param_getBottom.Keyword"
            placeholder="請輸入關鍵字"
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
      <table>
        <thead>
          <tr>
            <td class="single tc">置頂</td>
            <td class="w120 tc">日期</td>
            <td class="w100 tc">分類</td>
            <td class="img">縮圖</td>
            <td class="grow">標題</td>
            <td class="two">操作</td>
          </tr>
        </thead>

        <tbody>
          <template v-if="data_getBottom.infos?.length">
            <tr
              v-for="item in data_getBottom.infos"
              :key="item.socialMediaBackStageId"
            >
              <td class="single tc">
                <div
                  class="RCBox"
                  :class="{ block: data_getTop.infos?.length >= 3 }"
                >
                  <div class="box">
                    <label>
                      <input
                        type="checkbox"
                        v-model="item.isTop"
                        @change="topChange(item.socialMediaBackStageId)"
                      />
                      <b class="mc"></b>
                    </label>
                  </div>
                </div>
              </td>
              <td class="w120 tc">
                {{ item.date ? dayjs(item.date).format("YYYY/MM/DD") : "-" }}
              </td>
              <td class="w100 tc">
                {{ mediaType(item.socialMediaTypeId) }}
              </td>

              <td class="img">
                <p><img :src="item.link" alt="youtube thumbnail" /></p>
              </td>

              <td class="grow">{{ item.title_CN }}</td>
              <td class="two">
                <div class="btnBox">
                  <router-link
                    :to="{
                      name: 'SocialMediaEdit',
                      params: { id: item.socialMediaBackStageId },
                    }"
                    title="編輯"
                    class="btn orgLight"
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
                    @click="deleteClick(item.socialMediaBackStageId)"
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
  </div>

  <ErrorCard v-else :data="data_getBottom" />
</template>

<style lang="scss" src="@/assets/style/searchBox.scss" scoped></style>
<style lang="scss" scoped>
.RCBox > .box {
  justify-content: center;

  > label {
    padding: 0.5rem 0.25rem;

    > .mc {
      margin: 0;
    }
  }
}

.w100 {
  width: 100px !important;
  flex-shrink: 0;
}

.w120 {
  flex-shrink: 0;
}
</style>
