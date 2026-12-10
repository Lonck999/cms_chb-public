<script setup>
import { ref, watchEffect, computed, onMounted } from "vue";
import { useWebContent } from "@/stores/WebContent";
import { useGeneralStore } from "@/stores/General.js";

import CKEditor_LiteBulletTable from "@/components/editor/CKEditor_LiteBulletTable.vue";
import CKEditor_LiteTable from "@/components/editor/CKEditor_LiteTable.vue";
import CKEditor_Table from "@/components/editor/CKEditor_Table.vue";

import Icons from "@/components/icons/Icons.vue";
import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";

import BulletSubList from "@/components/WebContent/BulletSubList.vue";
import BulletAddDropdown from "@/components/WebContent/BulletAddDropdown.vue";

const props = defineProps({
  data_model: Object,
  level: String,
  disabled: Boolean,
});

const emit = defineEmits([
  "lv2Add",
  "lv2Delete",
  "lv3Add",
  "lv3Delete",
  "lv4Add",
  "lv4Delete",
]);

const store_general = useGeneralStore();
const { numberOnlyNoPoint } = store_general;

const store_content = useWebContent();
const { radio_m_subBullet } = store_content;
const { dropdown_m_table } = store_content;

onMounted(() => {
  common_groupTrID.value = null;
  common_trID.value = null;
  tableDataSort();
});

// table -------
// thead -------
const standard_th = {
  thId: null,
  thTitle: "",
  thWidth: null,
  thWidthMobile: null,
  align: "left",
  verticalAlign: "",
};
const addTh = () => {
  const th = JSON.parse(JSON.stringify(standard_th));
  const th_length = props.data_model.modelBulletTableHeads.length;

  props.data_model.modelBulletTableHeads.push({
    ...th,
    thId: th_length + 1,
    sort: th_length + 1,
  });
  // thWidthSetting();

  props.data_model.modelBulletTableTrs.forEach((tr) => {
    if (tr.modelBulletTableTds?.length >= th_length + 1) return;

    tr.modelBulletTableTds.push({
      ...standard_td,
      trId: tr.trId,
      thId: th_length + 1,
      sort: th_length + 1,
    });
  });
};

const deleteTh = (index) => {
  props.data_model.modelBulletTableHeads.splice(index, 1);
  props.data_model.modelBulletTableTrs.forEach((lv1) => {
    lv1.modelBulletTableTds.splice(index, 1);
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
  modelBulletTableTds: [],
  sort: null,
};
const standard_td = { trId: null, thId: null, tdValue: "" };

// 新增欄 -------
const addTr = (tdCount) => {
  const tr_count = props.data_model.modelBulletTableTrs?.length;

  const tr = {
    trId: tr_count + 1,
    sort: tr_count + 1,
    modelBulletTableTds: [],
  };
  const td = JSON.parse(JSON.stringify(standard_td));

  for (let i = 0; i < tdCount; i++) {
    tr.modelBulletTableTds.push({
      ...structuredClone(td),
      trId: tr_count + 1,
      thId: i + 1,
    });
  }
  props.data_model.modelBulletTableTrs.push(structuredClone(tr));
};

// dataSort -------
// 這裡的做法，讓資料跟 papa 層連動：1. 統一直接動父層的資料、2. 使用 tableDataSort 重新整理成我要的資料
const common_groupTrID = ref(null);
const common_trID = ref(null);

const tableDataSort = () => {
  // why this code? -------
  // const tr_length = props.data_model.modelBulletTableTrs.length;
  // props.data_model.modelBulletTableTrs.forEach((tr) => {
  //   if (tr.modelBulletTableTds.length < tr_length) {
  //     const target_td = structuredClone(standard_td);

  //     while (tr.modelBulletTableTds.length <= tr_length) {
  //       tr.modelBulletTableTds.push(target_td);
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

    props.data_model.modelBulletTableTrs.forEach((tr) => {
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
//   const thList = props.data_model.modelBulletTableHeads;

//   if (props.data_model.tableType === "1") {
//     thList[0].thWidth = 50;
//     thList[1].thWidth = 50;
//     thList[0].thWidthMobile = 50;
//     thList[1].thWidthMobile = 50;
//   } else {
//     const th_count = thList.length;
//     const th_width = Math.round(100 / th_count);
//     thList.forEach((th) => {
//       th.thWidth = th_width;
//       th.thWidthMobile = th_width;
//     });
//   }
// }

// function tableDataClean() {
//   props.data_model.modelBulletTableHeads.forEach((th) => (th.thTitle = ""));
//   props.data_model.modelBulletTableTrs.forEach((tr) =>
//     tr.modelBulletTableTds.forEach((td) => (td.tdValue = ""))
//   );
// }

const addGroup = () => {
  const targetTr = structuredClone(standard_tr);

  common_groupTrID.value++;
  common_trID.value++;

  props.data_model.modelBulletTableHeads.forEach((th) => {
    targetTr.modelBulletTableTds.push({
      ...structuredClone(standard_td),
      thId: th.thId,
      sort: th.sort,
      trId: common_trID.value,
    });
  });

  targetTr.groupTrId = common_groupTrID.value;
  targetTr.trId = common_trID.value;

  props.data_model.modelBulletTableTrs.push(targetTr);

  // // sort issue unknown ---
  // // props.data_model.modelBulletTableTrs.sort((a, b) => b.groupTrId - a.groupTrId);

  tableDataSort();
};

const deleteGroup = (group_index, group_trID) => {
  data_tdGroupList.value.splice(group_index, 1);

  // 刪除多筆資料，因此用 filter
  props.data_model.modelBulletTableTrs =
    props.data_model.modelBulletTableTrs.filter(
      (item) => item.groupTrId !== group_trID
    );
};

const addGroupTr = (dataSrc, groupID, index) => {
  const target_tr = structuredClone(standard_tr);

  common_trID.value++;

  props.data_model.modelBulletTableHeads.forEach((th) =>
    target_tr.modelBulletTableTds.push({
      ...structuredClone(standard_td),
      thId: th.thId,
      sort: th.sort,
      trId: common_trID.value,
    })
  );

  target_tr.groupTrId = groupID;
  target_tr.trId = common_trID.value;

  dataSrc.splice(index + 1, 0, target_tr);

  const papaIndex = props.data_model.modelBulletTableTrs.findIndex(
    (item) => item.trId === dataSrc[index].trId
  );
  props.data_model.modelBulletTableTrs.splice(papaIndex + 1, 0, target_tr);

  dataSrc.forEach((item, i) => (item.sort = i + 1));

  tableDataSort();

  // dataSrc.push(target_tr)
  // dataSrc.forEach((item, index) => (item.sort = index + 1));
  // 資料連動到 papa 層 ---
  // props.data_model.modelBulletTableTrs.push(target_tr);
};

const deleteGroupTr = (dataSrc, tr_ID, tr_index, group_index) => {
  const papaTrIndex = props.data_model.modelBulletTableTrs.findIndex(
    (item) => item.trId === tr_ID
  );
  const group_trID = dataSrc[0].groupTrId;

  dataSrc.splice(tr_index, 1);
  props.data_model.modelBulletTableTrs.splice(papaTrIndex, 1);

  if (!dataSrc.length) deleteGroup(group_index, group_trID);
};

const lvDelete = () => {
  if (props.level === "lv2") emit("lv2Delete");
  else if (props.level === "lv3" || props.level === "lv3d5") emit("lv3Delete");
};

function lv3BulletSort(dataSrc) {
  dataSrc.forEach((item, itemIndex) => {
    item.sort = itemIndex + 1;
  });
}

const standard_lv3Bullet = {
  content: {
    bulletGroupId: 1,
    model: "content",

    contentType: "1",
    content: "",

    subBulletType: "",
    modelSubBullet: [],
    subBulletList: [],
    sort: null,
    hasSubBullet: false,
  },
  link: {
    bulletGroupId: 1,
    model: "link",

    link: "",
    linkName: "",
    linkType: "1",

    subBulletType: "",
    modelSubBullet: [],
    subBulletList: [],
    sort: null,
    hasSubBullet: false,
  },
  img: {
    bulletGroupId: 1,
    model: "img",

    fileBase64String: "",
    fileReplaceText: "",
    fileName: "",
    imgAlign: "left",
    imgWidth: null,

    filePath: "",
    errMsg: "",

    subBulletType: "",
    modelSubBullet: [],
    subBulletList: [],
    sort: null,
    hasSubBullet: false,
  },
  file: {
    bulletGroupId: 1,
    model: "file",

    fileType: "1",
    modelBulletFileLists: [
      {
        fileBase64String: "",
        fileReplaceText: "",
        fileName: "",
        sort: null,
      },
    ],

    subBulletType: "",
    modelSubBullet: [],
    subBulletList: [],
    sort: null,
    hasSubBullet: false,
  },
  table: {
    bulletGroupId: 1,
    model: "table",

    tableType: "1",
    thWidthMob1: null,
    thWidthMob2: null,

    modelBulletTableHeads: [
      {
        thId: 1,
        thTitle: "",
        thWidth: null,
        // thWidthMobile: 50,
        align: "left",
        verticalAlign: "",
        sort: 1,
      },
      {
        thId: 2,
        thTitle: "",
        thWidth: null,
        // thWidthMobile: 50,
        align: "left",
        verticalAlign: "",
        sort: 2,
      },
    ],
    modelBulletTableTrs: [
      {
        trId: 1,
        groupTrId: null,

        sort: 1,
        modelBulletTableTds: [
          {
            thId: 1,
            trId: 1,
            tdValue: "",
          },
          {
            thId: 2,
            trId: 1,
            tdValue: "",
          },
        ],
      },
    ],

    subBulletType: "",
    modelSubBullet: [],
    subBulletList: [],
    sort: null,
    hasSubBullet: false,
  },
};

const standard_lv4Bullet = {
  model: "edit", // table
  tableType: "6",
  modelBulletTableHeads: [],
  modelBulletTableTrs: [],
  editorContent: "",
  sort: null,
};

const lv3Add = (dataSrc, dataIndex, addItem, lv4Index) => {
  if (addItem === "subBullet") {
    // 只能新增一筆 (階層三選擇樣式那塊)
    if (!dataSrc[dataIndex].modelSubBullet.length) {
      dataSrc[dataIndex].hasSubBullet = true;
      dataSrc[dataIndex].modelSubBullet.push({
        bulletType: "1",
        modelBulletContents: [],
        modelBulletLinks: [],
        modelBulletImages: [],
        modelBulletFiles: [],
        modelBulletTables: [],
        afterSpace: false,
        sort: 1,
        isLv4: true,
      });
    }

    return;
  }

  const targetLv3Bullet = JSON.parse(
    JSON.stringify(standard_lv3Bullet[addItem])
  );

  // dataSrc.splice(dataIndex + 1, 0, {
  //   ...targetLv3Bullet,
  // });

  dataSrc.push({ ...targetLv3Bullet })

  lv3BulletSort(dataSrc);
};

const lv3Delete = (dataSrc, dataIndex) => {
  dataSrc.splice(dataIndex, 1);
  lv3BulletSort(dataSrc);
};

const lv3ListDelete = () => {
  props.data_model.subBulletList = [];
  props.data_model.hasSubBullet = false;
};

const lv4Add = (dataSrc, dataIndex, addItem, lv4Index, all) => {
  const targetLv4Bullet = structuredClone(standard_lv4Bullet);
  // dataSrc[lv4Index - 1].modelBulletTables.splice(dataIndex, 0, {
  //   ...targetLv4Bullet,
  // });

  dataSrc[lv4Index - 1].modelBulletTables.push({ ...targetLv4Bullet })
  lv3BulletSort(dataSrc[lv4Index - 1].modelBulletTables);
};

const lv4Delete = (dataSrc, dataIndex, originData) => {
  dataSrc.modelSubBullet = [];
};

// -------
watchEffect(() => { });

// th ckeditor change ---
const thTitleChange = (dataSrc, dataStore) => {
  if (typeof dataSrc !== "string") return;
  dataStore.thTitle = dataSrc;
};

// -------
const th_width = computed(() => {
  let sum_th_width = null;

  if (props.data_model?.tableType === "1") {
    sum_th_width += Number(props.data_model.modelBulletTableHeads[0].thWidth);
    sum_th_width += Number(props.data_model.modelBulletTableHeads[1].thWidth);
  } else {
    props.data_model.modelBulletTableHeads.forEach(
      (th) => (sum_th_width += Number(th.thWidth))
    );
  }

  return !isNaN(sum_th_width) ? 100 - sum_th_width : "-";
  return 100 - sum_th_width;
});

const th_width_mobile = computed(() => {
  let sum_th_width = null;

  if (
    props.data_model?.tableType === "1" ||
    props.data_model?.tableType === "2"
  ) {
    // sum_th_width += Number(
    //   props.data_model.modelBulletTableHeads[0].thWidthMobile
    // );
    // sum_th_width += Number(
    //   props.data_model.modelBulletTableHeads[1].thWidthMobile
    // );
    const width1 = props.data_model.thWidthMob1
      ? props.data_model.thWidthMob1
      : 0;
    const width2 = props.data_model.thWidthMob2
      ? props.data_model.thWidthMob2
      : 0;

    sum_th_width += Number(width1);
    sum_th_width += Number(width2);
  } else {
    props.data_model.modelBulletTableHeads.forEach(
      (th) => (sum_th_width += Number(th.thWidthMobile))
    );
  }

  return !isNaN(sum_th_width) ? 100 - sum_th_width : "-";
  return 100 - sum_th_width;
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
  <LiModel_UI addAndDelete class="li_bullet" :hasAfterSpace="false" :level="level" @delete="lvDelete()"
    @lv2Add="(addItem) => $emit('lv2Add', addItem)" @lv3Add="(addItem) => $emit('lv3Add', addItem)">
    <template #modelTitle>表格模組</template>

    <template #default>
      <div class="selectBox">
        <label>
          <select v-model="data_model.tableType" @change="tableTypeChange()">
            <option v-for="item in dropdown_m_table" :key="item.value" :value="item.value">
              {{ item.name }}
              <span class="selectNull">{{ item.info }}</span>
            </option>
          </select>
          <b>
            <Icons name="rightArrow" />
          </b>
        </label>
      </div>

      <div v-if="data_model.tableType === '1' || data_model.tableType === '2'" class="sub_block right">
        <p class="ssTitle">手機版寬度比例</p>

        <div class="sub_row mob_thWidth">
          <label class="textType percentage">
            <input type="text" v-model="data_model.thWidthMob1" placeholder="" @input="numberOnlyNoPoint($event)"
              maxlength="3" />
          </label>

          <p class="colon">：</p>

          <label class="textType percentage">
            <input type="text" v-model="data_model.thWidthMob2" placeholder="" @input="numberOnlyNoPoint($event)"
              maxlength="3" />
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
          <template v-for="(th, th_index) in data_model.modelBulletTableHeads" :key="th.thId">
            <div v-if="th_index < 2" class="sub_row th gap_0d5rem">
              <div class="sub_block left">
                <div class="th_title_box">
                  <p class="ssTitle">表頭 {{ th_index + 1 }}</p>

                  <div class="align_box">
                    <Icons name="align-left2" :class="{ focus: th.align === 'left' }" @click="th.align = 'left'" />
                    <Icons name="align-center2" :class="{ focus: th.align === 'center' }"
                      @click="th.align = 'center'" />
                    <Icons name="align-right2" :class="{ focus: th.align === 'right' }" @click="th.align = 'right'" />
                    <b class="bar" />
                    <Icons name="align_vertical-top" :class="{ focus: th.verticalAlign === 'top' }"
                      @click="verticalAlign(th, 'top')" />
                  </div>
                </div>

                <CKEditor_LiteTable class="minH52" :modelValue="th.thTitle"
                  @update:modelValue="(newValue) => thTitleChange(newValue, th)" />
              </div>

              <!-- <div class="sub_block right">
                <p class="ssTitle">手機版寬度比例</p>

                <label class="textType percentage">
                  <input
                    type="text"
                    v-model="th.thWidthMobile"
                    placeholder=""
                    @input="numberOnlyNoPoint($event)"
                    maxlength="3"
                  />
                </label>
              </div> -->
              <div class="sub_block right">
                <p class="ssTitle">電腦版寬度比例</p>

                <label class="textType percentage">
                  <input type="text" v-model="th.thWidth" placeholder="" @input="numberOnlyNoPoint($event)"
                    maxlength="3" />
                </label>
              </div>
            </div>
          </template>
        </div>

        <p class="remind" style="margin-top: 0.5rem !important">
          若無填寫數值，將依照內文縮放比例顯示
        </p>
        <p class="remind">
          手機版剩餘比例：{{ th_width_mobile }} %
          <span class="mx_0d25rem">/</span> 電腦版剩餘比例：{{ th_width }}
          %
        </p>

        <p class="rowLine" />

        <div class="sub_block_wrapper inner_block has_deleteIcon"
          v-for="(lv1, lv1_index) in data_model.modelBulletTableTrs" :key="lv1.trId">
          <Icons v-if="data_model.modelBulletTableTrs?.length > 1" name="delete_circle" class="inBlock"
            @click="data_model.modelBulletTableTrs.splice(lv1_index, 1)" />

          <template v-for="(lv2, lv2_index) in lv1.modelBulletTableTds" :key="lv2_index">
            <div v-if="lv2_index < 2" class="sub_block">
              <p class="ssTitle">表格 {{ lv2_index + 1 }}</p>

              <CKEditor_LiteBulletTable class="minH52" :disabled="disabled" :modelValue="lv2.tdValue"
                @update:modelValue="
                  (newValue) => editorTrans(newValue, lv2, 'tdValue')
                " />
            </div>
          </template>
        </div>

        <div class="addList" @click="addTr(2)">
          <button type="button" class="btn_add">新增欄</button>
        </div>
      </template>

      <template v-if="data_model.tableType === '2' || data_model.tableType === '3'">
        <div class="sub_block_wrapper thList">
          <template v-for="(th, th_index) in data_model.modelBulletTableHeads" :key="th_index">
            <div class="sub_row th gap_0d5rem w100p">
              <div class="sub_block left">
                <!-- <p class="ssTitle">表頭 {{ th_index + 1 }}</p> -->
                <div class="th_title_box">
                  <p class="ssTitle">表頭 {{ th_index + 1 }}</p>

                  <div class="align_box">
                    <Icons name="align-left2" :class="{ focus: th.align === 'left' }" @click="th.align = 'left'" />
                    <Icons name="align-center2" :class="{ focus: th.align === 'center' }"
                      @click="th.align = 'center'" />
                    <Icons name="align-right2" :class="{ focus: th.align === 'right' }" @click="th.align = 'right'" />
                    <b class="bar" />
                    <Icons name="align_vertical-top" :class="{ focus: th.verticalAlign === 'top' }"
                      @click="verticalAlign(th, 'top')" />
                  </div>
                </div>

                <label class="textType has_deleteIcon has_input">
                  <CKEditor_LiteTable class="minH52" :modelValue="th.thTitle" @update:modelValue="
                    (newValue) => thTitleChange(newValue, th)
                  " />

                  <Icons v-show="th_index > 1" name="delete_circle" class="inTh" @click="deleteTh(th_index)" />
                </label>
              </div>

              <div class="sub_block right">
                <p class="ssTitle">電腦版寬度比例</p>

                <label class="textType percentage">
                  <input type="text" v-model="th.thWidth" placeholder="" @input="numberOnlyNoPoint($event)"
                    maxlength="3" />
                </label>
              </div>
            </div>
          </template>
        </div>

        <p class="remind" style="margin-top: 0.5rem !important">
          若無填寫數值，將依照內文縮放比例顯示
        </p>
        <p class="remind">
          <template v-if="data_model.tableType === '2'">
            手機版剩餘比例：{{ th_width_mobile }} %
            <span class="mx_0d25rem">/</span>
          </template>
          電腦版剩餘比例：{{ th_width }} %
        </p>

        <div class="addList" @click="addTh()">
          <button type="button" class="btn_add">新增表頭</button>
        </div>

        <p class="rowLine" />
        <div class="sub_block_wrapper inner_block has_deleteIcon"
          v-for="(lv1, lv1_index) in data_model.modelBulletTableTrs" :key="lv1.trId">
          <Icons v-if="data_model.modelBulletTableTrs?.length > 1" name="delete_circle" class="inBlock"
            @click="data_model.modelBulletTableTrs.splice(lv1_index, 1)" />
          <template v-for="(lv2, lv2_index) in lv1.modelBulletTableTds" :key="lv2_index">
            <div v-if="lv2_index < data_model.modelBulletTableHeads?.length" class="sub_block">
              <p class="ssTitle">表格 {{ lv2_index + 1 }}</p>

              <CKEditor_LiteBulletTable class="minH52" placeholder="表格內容" :disabled="disabled" :modelValue="lv2.tdValue"
                @update:modelValue="
                  (newValue) => editorTrans(newValue, lv2, 'tdValue')
                " />
            </div>
          </template>
        </div>

        <div class="addList" @click="addTr(data_model.modelBulletTableHeads?.length)">
          <button type="button" class="btn_add">新增欄</button>
        </div>
      </template>

      <template v-if="data_model.tableType === '4' || data_model.tableType === '5'">
        <div class="sub_block_wrapper thList">
          <template v-for="(th, th_index) in data_model.modelBulletTableHeads" :key="th_index">
            <div class="sub_row th gap_0d5rem w100p">
              <div class="sub_block left">
                <div class="th_title_box">
                  <p class="ssTitle">表頭 {{ th_index + 1 }}</p>

                  <div class="align_box">
                    <Icons name="align-left2" :class="{ focus: th.align === 'left' }" @click="th.align = 'left'" />
                    <Icons name="align-center2" :class="{ focus: th.align === 'center' }"
                      @click="th.align = 'center'" />
                    <Icons name="align-right2" :class="{ focus: th.align === 'right' }" @click="th.align = 'right'" />
                    <b class="bar" />
                    <Icons name="align_vertical-top" :class="{ focus: th.verticalAlign === 'top' }"
                      @click="verticalAlign(th, 'top')" />
                  </div>
                </div>

                <label class="textType has_deleteIcon has_input">
                  <CKEditor_LiteTable class="minH52" :modelValue="th.thTitle" @update:modelValue="
                    (newValue) => thTitleChange(newValue, th)
                  " />

                  <Icons v-show="th_index > 1" name="delete_circle" class="inTh" @click="deleteTh(th_index)" />
                </label>
              </div>

              <div class="sub_block right">
                <p class="ssTitle">電腦版寬度比例</p>

                <label class="textType percentage">
                  <input type="text" v-model="th.thWidth" placeholder="" @input="numberOnlyNoPoint($event)"
                    maxlength="3" />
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

        <div class="sub_block_wrapper inner_block has_deleteIcon" v-for="(group, group_index) in data_tdGroupList"
          :key="group.groupTrId">
          <Icons name="delete_circle" class="inBlock" @click="deleteGroup(group_index, group.groupTrId)" />

          <template v-for="(tr, tr_index) in group.groupTrList" :key="tr">
            <p v-if="tr_index > 0" class="rowLine" />

            <div v-for="(td, td_index) in tr.modelBulletTableTds" :key="td" class="sub_block">
              <template v-if="!(tr_index > 0 && td_index === 0)">
                <p class="ssTitle">表格 {{ td_index + 1 }}</p>

                <CKEditor_LiteBulletTable class="minH52" placeholder="表格內容" :disabled="disabled"
                  :modelValue="td.tdValue" @update:modelValue="
                    (newValue) => editorTrans(newValue, td, 'tdValue')
                  " />
              </template>
            </div>

            <div class="addList_box">
              <div class="addList blue" @click="
                addGroupTr(group.groupTrList, group.groupTrId, tr_index)
                ">
                <button type="button" class="btn_add">新增欄</button>
              </div>
              <div class="addList red" @click="
                deleteGroupTr(
                  group.groupTrList,
                  tr.trId,
                  tr_index,
                  group_index
                )
                ">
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
        <CKEditor_Table :modelValue="data_model.editorContent" @update:modelValue="
          (newValue) => editorTrans(newValue, data_model, 'editorContent')
        " />
      </template>

      <template v-if="level !== 'lv3d5'">
        <div v-if="data_model.subBulletList?.length || data_model.hasSubBullet" class="sub_bullet_wrapper">
          <div class="sub_bullet_icon_wrapper">
            <VMenu :triggers="['click']" :popperTriggers="['click']" placement="bottom">
              <Icons name="plus_circle" class="circle c_add" />

              <template #popper>
                <BulletAddDropdown level="lv3" @lv3Add="
                  (addItem) => lv3Add(data_model.subBulletList, -1, addItem)
                " />
              </template>
            </VMenu>

            <Icons name="delete_circle" class="circle c_delete" @click="lv3ListDelete()" />
          </div>

          <div class="title_box RCBox">
            <span class="sTitle">層級二</span>

            <div class="editRCBox">
              <template v-for="option in radio_m_subBullet" :key="option.value">
                <label class="radio">
                  <input type="radio" :value="option.value" v-model="data_model.modelSubBullet[0].bulletType" />
                  <b></b>
                  {{ option.name }}

                  <Icons class="ml-0d5rem" v-if="option.value === '1'" name="bullet_check" />
                  <Icons class="ml-0d25rem" v-else-if="option.value === '2'" name="bullet" />
                  <Icons class="ml-0d25rem" v-else-if="option.value === '3'" name="bullet_orange" />
                  <Icons class="ml-0d25rem" v-else-if="option.value === '4'" name="bullet_tri" />
                  <Icons class="ml-0d25rem" v-else-if="option.value === '5'" name="bullet_tri_orange" />
                  <Icons class="ml-0d5rem" v-else-if="option.value === '6'" name="bullet_number_orange" />
                  <Icons class="ml-0d5rem" v-else-if="option.value === '7'" name="bullet_number" />
                  <Icons class="ml-0d5rem" v-else-if="option.value === '8'" name="bullet_roman" />
                </label>
              </template>
            </div>
          </div>

          <ul v-if="data_model.subBulletList?.length" class="sub_bullet_box">
            <BulletSubList level="lv3d5" :data_subBullet="data_model.subBulletList" @lv3Add="
              (addItem, itemIndex) =>
                lv3Add(data_model.subBulletList, itemIndex, addItem)
            " @lv3Delete="
                (itemIndex) =>
                  lv3Delete(data_model.subBulletList, itemIndex, 'lv3d5')
              " />
          </ul>
        </div>
      </template>
      <template v-else>
        <div v-if="data_model.modelSubBullet?.length" class="sub_bullet_wrapper">
          <!-- <pre>
        {{ data_model.modelSubBullet }}
      </pre
          > -->
          <div class="sub_bullet_icon_wrapper">
            <VMenu :triggers="['click']" :popperTriggers="['click']" placement="bottom">
              <Icons name="plus_circle" class="circle c_add" />

              <template #popper>
                <BulletAddDropdown level="lv4" @lv4Add="
                  (addItem, itemIndex) =>
                    lv4Add(
                      data_model.modelSubBullet,
                      -1,
                      addItem,
                      data_model.modelSubBullet?.length,
                      data_model
                    )
                " />
              </template>
            </VMenu>

            <Icons name="delete_circle" class="circle c_delete" @click="lv4Delete(data_model)" />
          </div>

          <div class="title_box RCBox lv3">
            <span class="sTitle">層級三</span>

            <div class="editRCBox">
              <template v-for="option in radio_m_subBullet" :key="option.value">
                <label class="radio">
                  <input type="radio" :value="option.value" v-model="data_model.modelSubBullet[0].bulletType" />
                  <b></b>
                  {{ option.name }}

                  <Icons class="ml-0d5rem" v-if="option.value === '1'" name="bullet_check" />
                  <Icons class="ml-0d25rem" v-else-if="option.value === '2'" name="bullet" />
                  <Icons class="ml-0d25rem" v-else-if="option.value === '3'" name="bullet_orange" />
                  <Icons class="ml-0d25rem" v-else-if="option.value === '4'" name="bullet_tri" />
                  <Icons class="ml-0d25rem" v-else-if="option.value === '5'" name="bullet_tri_orange" />
                  <Icons class="ml-0d5rem" v-else-if="option.value === '6'" name="bullet_number_orange" />
                  <Icons class="ml-0d5rem" v-else-if="option.value === '7'" name="bullet_number" />
                  <Icons class="ml-0d5rem" v-else-if="option.value === '8'" name="bullet_roman" />
                </label>
              </template>
            </div>
          </div>
          <!-- {{data_model.modelSubBullet[0].modelBulletTables}} -->
          <ul v-if="data_model.modelSubBullet[0].modelBulletTables?.length" class="sub_bullet_box">
            <BulletSubList level="lv4" :data_subBullet="data_model.modelSubBullet[0].modelBulletTables" @lv4Add="
              (addItem, itemIndex) => lv4Add(data_model, itemIndex, addItem)
            " @lv4Delete="
                (addItem, itemIndex) =>
                  lv4Delete(
                    data_model.modelSubBullet[0].modelBulletTables,
                    addItem,
                    itemIndex
                  )
              " />
          </ul>
        </div>
      </template>
    </template>
  </LiModel_UI>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss" />
<style lang="scss" scoped src="@/assets/style/model_bullet.scss" />
<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

.remind {
  margin-top: 0.5rem !important;
  margin-left: auto;
}

.icon_box {
  &.inTh {
    inset: 50% 0.5rem auto auto;
    transform: translateY(-50%);
  }
}

.sub_block_wrapper {
  &.has_deleteIcon+.sub_block_wrapper.has_deleteIcon {
    position: relative;

    &::before {
      content: "";
      position: absolute;
      inset: -0.5rem 0 0 auto;
      display: flex;
      width: 100%;
      height: 1px;
      background-color: $grayEEE;
    }
  }
}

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

// .sub_block_wrapper {
//   &.inner_block {
//     // padding: 1.5rem 0.75rem 1rem;
//     padding-top: 1.5rem;
//   }
// }

.mob_thWidth {
  align-items: center;
  gap: 0.25rem;
  gap: 0rem;

  >.percentage {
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
