<script setup>
import { watchEffect } from "vue";
import { useWebContent } from "@/stores/WebContent";

import CKEditor_LiteBullet from "@/components/editor/CKEditor_LiteBullet.vue";
import Icons from "@/components/icons/Icons.vue";
import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";

import BulletSubList from "@/components/WebContent/BulletSubList.vue";
import BulletAddDropdown from "@/components/WebContent/BulletAddDropdown.vue";

const props = defineProps({
  data_model: Object,
  level: String,
});

const emit = defineEmits([
  "lv2Add",
  "lv2Delete",
  "lv3Add",
  "lv3Delete",
  "lv4Add",
  "lv4Delete",
]);

const store_content = useWebContent();
const { radio_m_subBullet } = store_content;
const { dropdown_m_content } = store_content;

// const store_content = useWebContent();
// const { radio_m_subBullet } = store_content;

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

// const standard_lv3Bullet = {
//   content: {
//     model: "content",
//     contentType: "",
//     content: "",
//     sort: null,
//   },
//   link: {
//     model: "link",
//     link: "",
//     linkName: "",
//     linkType: "1",
//     sort: null,
//   },
//   img: {
//     model: "img",
//     fileBase64String: "",
//     fileReplaceText: "",
//     fileName: "",
//     imgAlign: "left",
//     imgWidth: null,
//     filePath: "",
//     errMsg: "",
//     sort: null,
//   },
//   file: {
//     model: "file",
//     fileType: "1",
//     modelBulletFileLists: [
//       {
//         fileBase64String: "",
//         fileReplaceText: "",
//         fileName: "",
//         sort: null,
//       },
//     ],
//     sort: null,
//   },
//   table: {
//     model: "table",
//     tableType: "1",
//     modelBulletTableHeads: [
//       {
//         thId: 1,
//         thTitle: "",
//         thWidth: null,
//         sort: 1,
//       },
//       {
//         thId: 2,
//         thTitle: "",
//         thWidth: null,
//         sort: 2,
//       },
//     ],
//     modelBulletTableTrs: [
//       {
//         trId: 1,
//         groupTrId: null,

//         sort: 1,
//         modelBulletTableTds: [
//           {
//             thId: 1,
//             trId: 1,
//             tdValue: "",
//           },
//           {
//             thId: 2,
//             trId: 1,
//             tdValue: "",
//           },
//         ],
//       },
//     ],
//     sort: null,
//   },
// };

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

  dataSrc.push({ ...targetLv3Bullet });

  lv3BulletSort(dataSrc);
};

const lv3Delete = (dataSrc, dataIndex, target) => {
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

  dataSrc[lv4Index - 1].modelBulletTables.push({ ...targetLv4Bullet });
  lv3BulletSort(dataSrc[lv4Index - 1].modelBulletTables);
};

const lv4Delete = (dataSrc, dataIndex, originData) => {
  dataSrc.modelSubBullet = [];
};

watchEffect(() => {});

const editorTrans = (dataSrc, dataStore, target) => {
  if (typeof dataSrc !== "string") return;
  dataStore[target] = dataSrc;
};
</script>

<template>
  <LiModel_UI
    addAndDelete
    class="li_bullet"
    :hasAfterSpace="false"
    :level="level"
    @delete="lvDelete()"
    @lv2Add="(addItem) => $emit('lv2Add', addItem)"
    @lv3Add="(addItem) => $emit('lv3Add', addItem)"
  >
    <template #modelTitle>內文模組</template>

    <template #default>
      <div class="selectBox">
        <label>
          <select v-model="data_model.contentType">
            <option
              v-for="item in dropdown_m_content"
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

      <CKEditor_LiteBullet
        :modelValue="data_model.content"
        @update:modelValue="
          (newValue) => editorTrans(newValue, data_model, 'content')
        "
      />
      <template v-if="level !== 'lv3d5'">
        <div
          v-if="data_model.subBulletList?.length || data_model.hasSubBullet"
          class="sub_bullet_wrapper"
        >
          <div class="sub_bullet_icon_wrapper">
            <VMenu
              :triggers="['click']"
              :popperTriggers="['click']"
              placement="bottom"
            >
              <Icons name="plus_circle" class="circle c_add" />

              <template #popper>
                <BulletAddDropdown
                  level="lv3"
                  @lv3Add="
                    (addItem) => lv3Add(data_model.subBulletList, -1, addItem)
                  "
                />
              </template>
            </VMenu>

            <Icons
              name="delete_circle"
              class="circle c_delete"
              @click="lv3ListDelete()"
            />
          </div>

          <div class="title_box RCBox">
            <span class="sTitle">層級二</span>

            <div class="editRCBox">
              <template v-for="option in radio_m_subBullet" :key="option.value">
                <label class="radio">
                  <input
                    type="radio"
                    :value="option.value"
                    v-model="data_model.modelSubBullet[0].bulletType"
                  />
                  <b></b>
                  {{ option.name }}

                  <Icons
                    class="ml-0d5rem"
                    v-if="option.value === '1'"
                    name="bullet_check"
                  />
                  <Icons
                    class="ml-0d25rem"
                    v-else-if="option.value === '2'"
                    name="bullet"
                  />
                  <Icons
                    class="ml-0d25rem"
                    v-else-if="option.value === '3'"
                    name="bullet_orange"
                  />
                  <Icons
                    class="ml-0d25rem"
                    v-else-if="option.value === '4'"
                    name="bullet_tri"
                  />
                  <Icons
                    class="ml-0d25rem"
                    v-else-if="option.value === '5'"
                    name="bullet_tri_orange"
                  />
                  <Icons
                    class="ml-0d5rem"
                    v-else-if="option.value === '6'"
                    name="bullet_number_orange"
                  />
                  <Icons
                    class="ml-0d5rem"
                    v-else-if="option.value === '7'"
                    name="bullet_number"
                  />
                  <Icons
                    class="ml-0d5rem"
                    v-else-if="option.value === '8'"
                    name="bullet_roman"
                  />
                </label>
              </template>
            </div>
          </div>

          <ul v-if="data_model.subBulletList?.length" class="sub_bullet_box">
            <BulletSubList
              level="lv3d5"
              :data_subBullet="data_model.subBulletList"
              @lv3Add="
                (addItem, itemIndex) =>
                  lv3Add(data_model.subBulletList, itemIndex, addItem)
              "
              @lv3Delete="
                (itemIndex) =>
                  lv3Delete(data_model.subBulletList, itemIndex, 'lv3d5')
              "
            />
          </ul>
        </div>
      </template>
      <template v-else>
        <div
          v-if="data_model.modelSubBullet?.length"
          class="sub_bullet_wrapper"
        >
          <!-- <pre>
        {{ data_model.modelSubBullet }}
      </pre
          > -->
          <div class="sub_bullet_icon_wrapper">
            <VMenu
              :triggers="['click']"
              :popperTriggers="['click']"
              placement="bottom"
            >
              <Icons name="plus_circle" class="circle c_add" />

              <template #popper>
                <BulletAddDropdown
                  level="lv4"
                  @lv4Add="
                    (addItem, itemIndex) =>
                      lv4Add(
                        data_model.modelSubBullet,
                        -1,
                        addItem,
                        data_model.modelSubBullet?.length,
                        data_model
                      )
                  "
                />
              </template>
            </VMenu>

            <Icons
              name="delete_circle"
              class="circle c_delete"
              @click="lv4Delete(data_model)"
            />
          </div>

          <div class="title_box RCBox lv3">
            <span class="sTitle">層級三</span>

            <div class="editRCBox">
              <template v-for="option in radio_m_subBullet" :key="option.value">
                <label class="radio">
                  <input
                    type="radio"
                    :value="option.value"
                    v-model="data_model.modelSubBullet[0].bulletType"
                  />
                  <b></b>
                  {{ option.name }}

                  <Icons
                    class="ml-0d5rem"
                    v-if="option.value === '1'"
                    name="bullet_check"
                  />
                  <Icons
                    class="ml-0d25rem"
                    v-else-if="option.value === '2'"
                    name="bullet"
                  />
                  <Icons
                    class="ml-0d25rem"
                    v-else-if="option.value === '3'"
                    name="bullet_orange"
                  />
                  <Icons
                    class="ml-0d25rem"
                    v-else-if="option.value === '4'"
                    name="bullet_tri"
                  />
                  <Icons
                    class="ml-0d25rem"
                    v-else-if="option.value === '5'"
                    name="bullet_tri_orange"
                  />
                  <Icons
                    class="ml-0d5rem"
                    v-else-if="option.value === '6'"
                    name="bullet_number_orange"
                  />
                  <Icons
                    class="ml-0d5rem"
                    v-else-if="option.value === '7'"
                    name="bullet_number"
                  />
                  <Icons
                    class="ml-0d5rem"
                    v-else-if="option.value === '8'"
                    name="bullet_roman"
                  />
                </label>
              </template>
            </div>
          </div>
          <!-- {{data_model.modelSubBullet[0].modelBulletTables}} -->
          <ul
            v-if="data_model.modelSubBullet[0].modelBulletTables?.length"
            class="sub_bullet_box"
          >
            <BulletSubList
              level="lv4"
              :data_subBullet="data_model.modelSubBullet[0].modelBulletTables"
              @lv4Add="
                (addItem, itemIndex) => lv4Add(data_model, itemIndex, addItem)
              "
              @lv4Delete="
                (addItem, itemIndex) =>
                  lv4Delete(
                    data_model.modelSubBullet[0].modelBulletTables,
                    addItem,
                    itemIndex
                  )
              "
            />
          </ul>
        </div>
      </template>
    </template>
  </LiModel_UI>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped src="@/assets/style/model_bullet.scss"></style>
<style lang="scss" scoped></style>
