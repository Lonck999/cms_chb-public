<script setup>
import { ref, watchEffect, computed, onMounted } from "vue";
import { useFileStore } from "@/stores/File";
import { useGeneralStore } from "@/stores/General.js";

import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";
import Icons from "@/components/icons/Icons.vue";
import CKEditor_LiteImg from "@/components/editor/CKEditor_LiteImg.vue";
import CKEditor_LiteTable from "@/components/editor/CKEditor_LiteTable.vue";
import CKEditor_Table from "@/components/editor/CKEditor_Table.vue";

const props = defineProps({
  data_model: Object,
  dropdown_table: Array,
  disabled: Boolean,
});

defineEmits(["delete"]);

const store_general = useGeneralStore();
const { numberOnlyNoPoint } = store_general;

onMounted(() => {
  common_groupTrID.value = null;
  common_trID.value = null;
  tableDataSort();
  // thWidthSetting();
});

// table -------
// thead -------
const standard_th = {
  thId: null,
  thTitle: "",
  thWidth: null,
  align: "left",
  verticalAlign: "",
};
const addTh = () => {
  const th = JSON.parse(JSON.stringify(standard_th));
  const th_length = props.data_model.modelTableHeads.length;

  // add th ---
  props.data_model.modelTableHeads.push({
    ...th,
    thId: th_length + 1,
    sort: th_length + 1,
  });
  // thWidthSetting();

  // add td in tr ---
  props.data_model.modelTableTrs.forEach((tr) => {
    if (tr.modelTableTds?.length >= th_length + 1) return;

    tr.modelTableTds.push({
      ...standard_td,
      trId: tr.trId,
      thId: th_length + 1,
      sort: th_length + 1,
    });
  });
};

const deleteTh = (index) => {
  props.data_model.modelTableHeads.splice(index, 1);
  props.data_model.modelTableTrs.forEach((lv1) => {
    lv1.modelTableTds.splice(index, 1);
  });
};

// tbody -------
const data_tdGroupList = ref([]);
// const standard_trGroup = {
//   groupTrId: null,
//   groupTrList: [],
// };

const standard_tr = {
  trId: null,
  groupTrId: null,
  modelTableTds: [],
  sort: null,
};
const standard_td = { trId: null, thId: null, tdValue: "" };

// 新增欄 -------
const addTr = (tdCount) => {
  const tr_count = props.data_model.modelTableTrs?.length;

  const tr = {
    trId: tr_count + 1,
    sort: tr_count + 1,
    modelTableTds: [],
  };
  const td = JSON.parse(JSON.stringify(standard_td));

  for (let i = 0; i < tdCount; i++) {
    tr.modelTableTds.push({
      ...structuredClone(td),
      trId: tr_count + 1,
      thId: i + 1,
    });
  }
  props.data_model.modelTableTrs.push(structuredClone(tr));
};

// dataSort -------
// 這裡的做法，讓資料跟 papa 層連動：1. 統一直接動父層的資料、2. 使用 tableDataSort 重新整理成我要的資料
const common_groupTrID = ref(null);
const common_trID = ref(null);

const tableDataSort = () => {
  // why this code? -------
  // const tr_length = props.data_model.modelTableTrs.length;
  // props.data_model.modelTableTrs.forEach((tr) => {
  //   if (tr.modelTableTds.length < tr_length) {
  //     const target_td = structuredClone(standard_td);

  //     while (tr.modelTableTds.length <= tr_length) {
  //       tr.modelTableTds.push(target_td);
  //     }
  //   }
  // });

  if (
    props.data_model.tableType === "4" ||
    props.data_model.tableType === "5"
  ) {
    data_tdGroupList.value = [];
    // common_groupTrID.value = null;
    // common_trID.value = null;

    props.data_model.modelTableTrs.forEach((tr) => {
      if (tr.groupTrId > common_groupTrID.value)
        common_groupTrID.value = tr.groupTrId;
      if (tr.trId > common_trID.value) common_trID.value = tr.trId;

      const groupIndex = data_tdGroupList.value.findIndex(
        (item) => item.groupTrId === tr.groupTrId
      );

      if (groupIndex < 0) {
        data_tdGroupList.value.push({
          groupTrId: tr.groupTrId,
          groupTrList: [tr],
        });
      } else {
        data_tdGroupList.value[groupIndex].groupTrList.push(tr);
      }
    });
  }
};

const tableTypeChange = () => {
  // tableDataClean();
  // thWidthSetting();
  tableDataSort();
};

// function thWidthSetting() {
//   if (props.data_model.tableType === "1") {
//     props.data_model.modelTableHeads[0].thWidth = 50;
//     props.data_model.modelTableHeads[1].thWidth = 50;
//     props.data_model.modelTableHeads[0].thWidthMobile = 50;
//     props.data_model.modelTableHeads[1].thWidthMobile = 50;
//   } else {
//     const th_count = props.data_model.modelTableHeads.length;
//     const th_width = Math.round(100 / th_count);
//     props.data_model.modelTableHeads.forEach((th) => {
//       th.thWidth = th_width;
//       th.thWidthMobile = th_width;
//     });
//   }
// }

// function tableDataClean() {
//   // thead 不是使用 v-model 所以會錯誤
//   props.data_model.modelTableHeads.forEach((th) => (th.thTitle = ""));
//   props.data_model.modelTableTrs.forEach((tr) =>
//     tr.modelTableTds.forEach((td) => (td.tdValue = ""))
//   );
// }

const addGroup = () => {
  const targetTr = structuredClone(standard_tr);

  common_groupTrID.value++;
  common_trID.value++;

  props.data_model.modelTableHeads.forEach((th) => {
    targetTr.modelTableTds.push({
      ...structuredClone(standard_td),
      thId: th.thId,
      sort: th.sort,
      trId: common_trID.value,
    });
  });

  targetTr.groupTrId = common_groupTrID.value;
  targetTr.trId = common_trID.value;

  props.data_model.modelTableTrs.push(targetTr);

  // // sort issue unknown ---
  // // props.data_model.modelTableTrs.sort((a, b) => b.groupTrId - a.groupTrId);

  tableDataSort();
};

const deleteGroup = (group_index, group_trID) => {
  data_tdGroupList.value.splice(group_index, 1);

  // 刪除多筆資料，因此用 filter
  props.data_model.modelTableTrs = props.data_model.modelTableTrs.filter(
    (item) => item.groupTrId !== group_trID
  );
};

const addGroupTr = (dataSrc, groupID, index) => {
  const target_tr = structuredClone(standard_tr);

  common_trID.value++;

  props.data_model.modelTableHeads.forEach((th) =>
    target_tr.modelTableTds.push({
      ...structuredClone(standard_td),
      thId: th.thId,
      sort: th.sort,
      trId: common_trID.value,
    })
  );

  target_tr.groupTrId = groupID;
  target_tr.trId = common_trID.value;

  dataSrc.splice(index + 1, 0, target_tr);

  const papaIndex = props.data_model.modelTableTrs.findIndex(
    (item) => item.trId === dataSrc[index].trId
  );
  props.data_model.modelTableTrs.splice(papaIndex + 1, 0, target_tr);

  dataSrc.forEach((item, i) => (item.sort = i + 1));

  tableDataSort();

  // dataSrc.push(target_tr)
  // dataSrc.forEach((item, index) => (item.sort = index + 1));

  // 資料連動到 papa 層 ---
  // props.data_model.modelTableTrs.push(target_tr);
};

const deleteGroupTr = (dataSrc, tr_ID, tr_index, group_index) => {
  const papaTrIndex = props.data_model.modelTableTrs.findIndex(
    (item) => item.trId === tr_ID
  );
  const group_trID = dataSrc[0].groupTrId;

  dataSrc.splice(tr_index, 1);
  props.data_model.modelTableTrs.splice(papaTrIndex, 1);

  if (!dataSrc.length) deleteGroup(group_index, group_trID);
};

// -------
watchEffect(() => {});

// type 4&5 -------
const standard_tdGroupList = [
  {
    groupTrId: 1,
    groupTrList: [
      // standard tr
      {
        trId: 1,
        groupTrId: 1,
        modelTableTds: [
          { trId: 1, thId: 1, tdValue: "th1 td_value" },
          { trId: 1, thId: 2, tdValue: "th2 td_value" },
          { trId: 1, thId: 3, tdValue: "th3 td_value" },
          { trId: 1, thId: 4, tdValue: "th1 td_value" },
        ],
        sort: 1,
      },
      {
        trId: 2,
        groupTrId: 1, // trId 這是 trId
        modelTableTds: [
          { trId: 2, thId: 1, tdValue: "th1 td_value" },
          { trId: 2, thId: 2, tdValue: "th2 td_value" },
          { trId: 2, thId: 3, tdValue: "th3 td_value" },
          { trId: 2, thId: 4, tdValue: "th1 td_value" },
        ],
        sort: 2,
      },
    ],
  },
  {
    groupTrId: 2,
    groupTrList: [
      {
        trId: 1,
        groupTrId: 2,
        modelTableTds: [
          { trId: 1, thId: 1, tdValue: "th1 td_value" },
          { trId: 1, thId: 2, tdValue: "th2 td_value" },
          { trId: 1, thId: 3, tdValue: "th3 td_value" },
          { trId: 1, thId: 4, tdValue: "th1 td_value" },
        ],
        sort: 1,
      },
      {
        trId: 2,
        groupTrId: 2, // trId 這是 trId
        modelTableTds: [
          { trId: 2, thId: 1, tdValue: "th1 td_value" },
          { trId: 2, thId: 2, tdValue: "th2 td_value" },
          { trId: 2, thId: 3, tdValue: "th3 td_value" },
          { trId: 2, thId: 4, tdValue: "th1 td_value" },
        ],
        sort: 2,
      },
    ],
  },
];

// th ckeditor change ---
const thTitleChange = (dataSrc, dataStore) => {
  if (typeof dataSrc !== "string") return;
  dataStore.thTitle = dataSrc;
};

// -------
const th_width = computed(() => {
  let sum_th_width = null;

  if (props.data_model?.tableType === "1") {
    sum_th_width += Number(props.data_model.modelTableHeads[0].thWidth);
    sum_th_width += Number(props.data_model.modelTableHeads[1].thWidth);
  } else {
    props.data_model.modelTableHeads.forEach(
      (th) => (sum_th_width += Number(th.thWidth))
    );
  }

  return !isNaN(sum_th_width) ? 100 - sum_th_width : "-";
});

const th_width_mobile = computed(() => {
  let sum_th_width = 0;

  if (
    props.data_model?.tableType === "1" ||
    props.data_model?.tableType === "2"
  ) {
    const width1 = props.data_model.thWidthMob1
      ? props.data_model.thWidthMob1
      : 0;
    const width2 = props.data_model.thWidthMob2
      ? props.data_model.thWidthMob2
      : 0;

    sum_th_width += Number(width1);
    sum_th_width += Number(width2);
  } else {
    props.data_model.modelTableHeads.forEach(
      (th) => (sum_th_width += Number(th.thWidthMobile))
    );
  }

  return !isNaN(sum_th_width) ? 100 - sum_th_width : "-";
});

const editorTrans = (dataSrc, dataStore, target) => {
  if (typeof dataSrc !== "string") return;
  dataStore[target] = dataSrc;
};

// -------
const verticalAlign = (source, target) => {
  if (source.verticalAlign === target) source.verticalAlign = "";
  else source.verticalAlign = target;
};
</script>

<template>
  <LiModel_UI
    dropdown
    minHeight="7rem"
    dropdownSec="1s"
    :afterSpace="data_model.afterSpace"
    :showDropdown="data_model.showDropdown"
    @afterSpace="(value) => (data_model.afterSpace = value)"
    @delete="$emit('delete')"
    @showDropdown="(value) => (data_model.showDropdown = value)"
  >
    <template #modelTitle>表格模組</template>

    <template #default>
      <div class="selectBox">
        <label>
          <select v-model="data_model.tableType" @change="tableTypeChange()">
            <option
              v-for="item in dropdown_table"
              :key="item.value"
              :value="item.value"
            >
              {{ item.name }}
              <span class="selectNull">{{ item.info }}</span>
            </option>
          </select>
          <b><Icons name="rightArrow" /></b>
        </label>
      </div>

      <div
        v-if="data_model.tableType === '1' || data_model.tableType === '2'"
        class="sub_block right"
      >
        <p class="ssTitle">手機版寬度比例</p>

        <div class="sub_row mob_thWidth">
          <label class="textType percentage">
            <input
              type="text"
              v-model="data_model.thWidthMob1"
              placeholder=""
              @input="numberOnlyNoPoint($event)"
              maxlength="3"
            />
          </label>

          <p class="colon">：</p>

          <label class="textType percentage">
            <input
              type="text"
              v-model="data_model.thWidthMob2"
              placeholder=""
              @input="numberOnlyNoPoint($event)"
              maxlength="3"
            />
          </label>

          <div class="remind_box">
            <p class="remind">手機版剩餘比例：{{ th_width_mobile }} %</p>
            <p class="remind">若無填寫數值，將依照內文縮放比例顯示</p>
          </div>
        </div>
      </div>

      <p class="rowLine" />

      <template v-if="data_model.tableType === '1'">
        <div class="sub_block_wrapper thList">
          <template
            v-for="(th, th_index) in data_model.modelTableHeads"
            :key="th.thId"
          >
            <div v-if="th_index < 2" class="sub_row th gap_0d5rem">
              <div class="sub_block left">
                <div class="th_title_box">
                  <p class="ssTitle">表頭 {{ th_index + 1 }}</p>

                  <div class="align_box">
                    <Icons
                      name="align-left2"
                      :class="{ focus: th.align === 'left' }"
                      @click="th.align = 'left'"
                    />
                    <Icons
                      name="align-center2"
                      :class="{ focus: th.align === 'center' }"
                      @click="th.align = 'center'"
                    />
                    <Icons
                      name="align-right2"
                      :class="{ focus: th.align === 'right' }"
                      @click="th.align = 'right'"
                    />
                    <b class="bar" />
                    <Icons
                      name="align_vertical-top"
                      :class="{ focus: th.verticalAlign === 'top' }"
                      @click="verticalAlign(th, 'top')"
                    />
                  </div>
                </div>

                <CKEditor_LiteTable
                  class="minH52"
                  :modelValue="th.thTitle"
                  @update:modelValue="(newValue) => thTitleChange(newValue, th)"
                />
              </div>

              <div class="sub_block right">
                <p class="ssTitle">電腦版寬度比例</p>

                <label class="textType percentage">
                  <input
                    type="text"
                    v-model="th.thWidth"
                    placeholder=""
                    @input="numberOnlyNoPoint($event)"
                    maxlength="3"
                  />
                </label>
              </div>
            </div>
          </template>
        </div>

        <p class="remind" style="margin-top: 0.5rem !important">
          電腦版剩餘比例：{{ th_width }}%
        </p>

        <p class="rowLine" />
        <div
          class="sub_block_wrapper inner_block has_deleteIcon"
          v-for="(lv1, lv1_index) in data_model.modelTableTrs"
          :key="lv1.trId"
        >
          <Icons
            v-if="data_model.modelTableTrs?.length > 1"
            name="delete_circle"
            class="inBlock"
            @click="data_model.modelTableTrs.splice(lv1_index, 1)"
          />

          <template
            v-for="(lv2, lv2_index) in lv1.modelTableTds"
            :key="lv2_index"
          >
            <div v-if="lv2_index < 2" class="sub_block">
              <p class="ssTitle">表格 {{ lv2_index + 1 }}</p>

              <CKEditor_LiteImg
                class="minH52"
                :disabled="disabled"
                :modelValue="lv2.tdValue"
                @update:modelValue="
                  (newValue) => editorTrans(newValue, lv2, 'tdValue')
                "
              />
            </div>
          </template>
        </div>

        <div class="addList" @click="addTr(2)">
          <button type="button" class="btn_add">新增欄</button>
        </div>
      </template>

      <template
        v-if="data_model.tableType === '2' || data_model.tableType === '3'"
      >
        <div class="sub_block_wrapper thList">
          <template
            v-for="(th, th_index) in data_model.modelTableHeads"
            :key="th_index"
          >
            <div class="sub_row th gap_0d5rem w100p">
              <div class="sub_block left">
                <!-- <p class="ssTitle">表頭 {{ th_index + 1 }}</p> -->
                <div class="th_title_box">
                  <p class="ssTitle">表頭 {{ th_index + 1 }}</p>

                  <div class="align_box">
                    <Icons
                      name="align-left2"
                      :class="{ focus: th.align === 'left' }"
                      @click="th.align = 'left'"
                    />
                    <Icons
                      name="align-center2"
                      :class="{ focus: th.align === 'center' }"
                      @click="th.align = 'center'"
                    />
                    <Icons
                      name="align-right2"
                      :class="{ focus: th.align === 'right' }"
                      @click="th.align = 'right'"
                    />
                    <b class="bar" />
                    <Icons
                      name="align_vertical-top"
                      :class="{ focus: th.verticalAlign === 'top' }"
                      @click="verticalAlign(th, 'top')"
                    />
                  </div>
                </div>

                <label class="textType has_deleteIcon">
                  <CKEditor_LiteTable
                    class="minH52"
                    :modelValue="th.thTitle"
                    @update:modelValue="
                      (newValue) => thTitleChange(newValue, th)
                    "
                  />

                  <Icons
                    v-show="th_index > 1"
                    name="delete_circle"
                    class="inTh"
                    @click="deleteTh(th_index)"
                  />
                </label>
              </div>

              <div class="sub_block right">
                <p class="ssTitle">電腦版寬度比例</p>

                <label class="textType percentage">
                  <input
                    type="text"
                    v-model="th.thWidth"
                    placeholder=""
                    @input="numberOnlyNoPoint($event)"
                    maxlength="3"
                  />
                </label>
              </div>
            </div>
          </template>
        </div>

        <p
          v-if="data_model.tableType === '3'"
          class="remind"
          style="margin-top: 0.5rem !important"
        >
          若無填寫數值，將依照內文縮放比例顯示
        </p>
        <p class="remind">電腦版剩餘比例：{{ th_width }} %</p>

        <div class="addList" @click="addTh()">
          <button type="button" class="btn_add">新增表頭</button>
        </div>

        <p class="rowLine" />
        <div
          class="sub_block_wrapper inner_block has_deleteIcon"
          v-for="(lv1, lv1_index) in data_model.modelTableTrs"
          :key="lv1.trId"
        >
          <Icons
            v-if="data_model.modelTableTrs?.length > 1"
            name="delete_circle"
            class="inBlock"
            @click="data_model.modelTableTrs.splice(lv1_index, 1)"
          />
          <template
            v-for="(lv2, lv2_index) in lv1.modelTableTds"
            :key="lv2_index"
          >
            <div
              v-if="lv2_index < data_model.modelTableHeads?.length"
              class="sub_block"
            >
              <p class="ssTitle">表格 {{ lv2_index + 1 }}</p>

              <CKEditor_LiteImg
                class="minH52"
                placeholder="表格內容"
                :disabled="disabled"
                :modelValue="lv2.tdValue"
                @update:modelValue="
                  (newValue) => editorTrans(newValue, lv2, 'tdValue')
                "
              />
            </div>
          </template>
        </div>

        <div class="addList" @click="addTr(data_model.modelTableHeads?.length)">
          <button type="button" class="btn_add">新增欄</button>
        </div>
      </template>

      <template
        v-if="data_model.tableType === '4' || data_model.tableType === '5'"
      >
        <div class="sub_block_wrapper thList">
          <template
            v-for="(th, th_index) in data_model.modelTableHeads"
            :key="th_index"
          >
            <div class="sub_row th gap_0d5rem w100p">
              <div class="sub_block left">
                <div class="th_title_box">
                  <p class="ssTitle">表頭 {{ th_index + 1 }}</p>

                  <div class="align_box">
                    <Icons
                      name="align-left2"
                      :class="{ focus: th.align === 'left' }"
                      @click="th.align = 'left'"
                    />
                    <Icons
                      name="align-center2"
                      :class="{ focus: th.align === 'center' }"
                      @click="th.align = 'center'"
                    />
                    <Icons
                      name="align-right2"
                      :class="{ focus: th.align === 'right' }"
                      @click="th.align = 'right'"
                    />
                    <b class="bar" />
                    <Icons
                      name="align_vertical-top"
                      :class="{ focus: th.verticalAlign === 'top' }"
                      @click="verticalAlign(th, 'top')"
                    />
                  </div>
                </div>

                <label class="textType has_deleteIcon has_input">
                  <CKEditor_LiteTable
                    class="minH52"
                    :modelValue="th.thTitle"
                    @update:modelValue="
                      (newValue) => thTitleChange(newValue, th)
                    "
                  />

                  <Icons
                    v-show="th_index > 1"
                    name="delete_circle"
                    class="inTh"
                    @click="deleteTh(th_index)"
                  />
                </label>
              </div>

              <div class="sub_block right">
                <p class="ssTitle">電腦版寬度比例</p>

                <label class="textType percentage">
                  <input
                    type="text"
                    v-model="th.thWidth"
                    placeholder=""
                    @input="numberOnlyNoPoint($event)"
                    maxlength="3"
                  />
                </label>
              </div>
            </div>
          </template>
        </div>

        <p class="remind" style="margin-top: 0.5rem !important">
          若無填寫數值，將依照內文縮放比例顯示
        </p>
        <p class="remind">電腦版剩餘比例：{{ th_width }} %</p>

        <div class="addList" @click="addTh()">
          <button type="button" class="btn_add">新增表頭</button>
        </div>

        <p class="rowLine" />

        <div
          class="sub_block_wrapper inner_block has_deleteIcon"
          v-for="(group, group_index) in data_tdGroupList"
          :key="group.groupTrId"
        >
          <Icons
            name="delete_circle"
            class="inBlock"
            @click="deleteGroup(group_index, group.groupTrId)"
          />

          <template v-for="(tr, tr_index) in group.groupTrList" :key="tr">
            <p v-if="tr_index > 0" class="rowLine" />

            <div
              v-for="(td, td_index) in tr.modelTableTds"
              :key="td"
              class="sub_block"
            >
              <template v-if="!(tr_index > 0 && td_index === 0)">
                <p class="ssTitle">表格 {{ td_index + 1 }}</p>

                <CKEditor_LiteImg
                  class="minH52"
                  placeholder="表格內容"
                  :disabled="disabled"
                  :modelValue="td.tdValue"
                  @update:modelValue="
                    (newValue) => editorTrans(newValue, td, 'tdValue')
                  "
                />
              </template>
            </div>

            <div class="addList_box">
              <div
                class="addList blue"
                @click="
                  addGroupTr(group.groupTrList, group.groupTrId, tr_index)
                "
              >
                <button type="button" class="btn_add">新增欄</button>
              </div>
              <div
                class="addList red"
                @click="
                  deleteGroupTr(
                    group.groupTrList,
                    tr.trId,
                    tr_index,
                    group_index
                  )
                "
              >
                <button type="button" class="btn_add">刪除欄</button>
              </div>
            </div>
          </template>
        </div>

        <div class="addList" @click="addGroup()">
          <button type="button" class="btn_add">新增欄</button>
        </div>
      </template>

      <template v-if="data_model.tableType === '6'">
        <!-- <pre>{{ data_model }}</pre> -->
        <CKEditor_Table
          class="unset"
          :modelValue="data_model.editorContent"
          @update:modelValue="
            (newValue) => editorTrans(newValue, data_model, 'editorContent')
          "
          
        />
      </template>
    </template>
  </LiModel_UI>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

.remind {
  margin-top: 0.25rem !important;
  margin-left: auto;
}
.icon_box {
  &.inTh {
    inset: 50% 0.5rem auto auto;
    transform: translateY(-50%);
  }
}

.sub_block_wrapper {
  &.inner_block {
    // padding: 1.5rem 0.75rem 1rem;
    padding-top: 1.5rem;
  }
}

.mob_thWidth {
  align-items: center;
  gap: 0.25rem;
  gap: 0rem;

  > .percentage {
    width: 95px;
  }

  .colon {
    font-size: 1.5rem;
    font-weight: 700;
    line-height: 1;
  }
}

.remind_box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  margin-left: 1rem;

  .remind {
    margin: unset !important;
  }
}

.th_title_box {
  display: flex;
  align-items: center;
  margin-right: 0.25rem;

  .align_box {
    display: flex;
    gap: 0.5rem;
    color: #ccced1;

    .icon_box {
      width: 0.8125rem;
      height: 0.8125rem;
      cursor: pointer;
      transition: color 0.12s ease;

      &:hover {
        color: rgba($dark, 0.7) !important;
      }

      &.focus {
        color: $dark;
      }
    }

    .bar {
      width: 1px;
      height: 0.8125rem;
      background-color: currentColor;
    }
  }
}
</style>
