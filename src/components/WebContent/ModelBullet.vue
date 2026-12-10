<script setup>
import { watchEffect, onMounted } from "vue";
import { useWebContent } from "@/stores/WebContent";

import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";
import Icons from "@/components/icons/Icons.vue";

import BulletAddDropdown from "@/components/WebContent/BulletAddDropdown.vue";
import BulletSubList from "@/components/WebContent/BulletSubList.vue";

const props = defineProps({
  data_model: Object,
  dropdown_bullet: Array,
  disabled: Boolean,
});

defineEmits(["delete", "imgUpload", "imgDelete"]);

onMounted(() => {
  dataTrans();
});

const store_content = useWebContent();
const { radio_m_subBullet } = store_content;

const bulletTypeList = [
  { listName: "modelBulletContents", modelName: "content" },
  { listName: "modelBulletFiles", modelName: "file" },
  { listName: "modelBulletImgs", modelName: "img" },
  { listName: "modelBulletLinks", modelName: "link" },
  { listName: "modelBulletTables", modelName: "table" },
];

const standard_bulletGroup = {
  bulletGroupId: null,
  modelList: [],
};

const standard_subBullet = {
  bulletType: "1",
  modelBulletContents: [],
  modelBulletLinks: [],
  modelBulletImgs: [],
  modelBulletFiles: [],
  modelBulletTables: [],
};

// thinking step -------
function dataTrans() {
  if (!props.data_model.bulletList?.length) {
    // bulletList 是拿來裝 bullet 裡面整理好位置的
    props.data_model.bulletList = [];

    bulletTypeList.forEach((item) => {
      const lv2_bulletList = props.data_model[item.listName];
      if (!lv2_bulletList?.length) return;
      // src lv2 bullet trans ---
      lv2_bulletList.forEach((lv2_bullet) => {
        const groupId = lv2_bullet.bulletGroupId;
        const target_bulletList = props.data_model.bulletList;

        // src lv3 bullet trans ---
        if (!lv2_bullet.subBulletList) lv2_bullet.subBulletList = [];
        if (!lv2_bullet.subBulletList?.length) {
          bulletTypeList.forEach((item) => {
            if (!lv2_bullet.modelSubBullet?.length) {
              lv2_bullet.modelSubBullet[0] =
                structuredClone(standard_subBullet);
            }

            const lv3_bulletList =
              lv2_bullet.modelSubBullet?.[0]?.[item.listName];

            if (!lv3_bulletList?.length) return;
            lv3_bulletList.forEach((lv3_bullet) => {
              lv2_bullet.subBulletList[lv3_bullet.sort - 1] = {
                ...lv3_bullet,
                model: item.modelName,
              };

              if (lv3_bullet.modelSubBullet.length) {
                lv3_bullet.modelSubBullet.forEach((lv4_bullet) => {
                  lv4_bullet.modelBulletTables.forEach((lv4_bulletTable) => {
                    lv4_bulletTable.model = "edit";
                  });
                });
              }
            });
          });
        }

        // 依照 group index 放進 bulletList 的指定位置 ---
        if (!target_bulletList[groupId - 1]) {
          target_bulletList[groupId - 1] = {
            bulletGroupId: groupId,
            modelList: [],
          };
        }

        target_bulletList[groupId - 1].modelList[lv2_bullet.sort - 1] = {
          ...lv2_bullet,
          model: item.modelName,
          hasSubBullet: !!lv2_bullet.subBulletList?.length, // 要在 lv3 bullet 整理完之後才可以加上去
        };
      });
    });

    if (!props.data_model.bulletList.length) {
      props.data_model.bulletList[0] = { bulletGroupId: 1, modelList: [] };
    }
  }
}

// -------
watchEffect(() => {});

// -------
// data standard -------
const standard_bullet = {
  content: {
    bulletGroupId: null,
    model: "content",

    contentType: "1",
    content: "",

    subBulletType: "",
    modelSubBullet: [{ bulletType: "1" }],
    subBulletList: [],
    sort: null,
  },
  link: {
    bulletGroupId: null,
    model: "link",

    link: "",
    linkName: "",
    linkType: "1",

    subBulletType: "",
    modelSubBullet: [{ bulletType: "1" }],
    subBulletList: [],
    sort: null,
  },
  img: {
    bulletGroupId: null,
    model: "img",

    fileBase64String: "",
    fileReplaceText: "",
    fileName: "",
    imgAlign: "left",
    imgWidth: null,

    filePath: "",
    errMsg: "",

    subBulletType: "",
    modelSubBullet: [{ bulletType: "1" }],
    subBulletList: [],
    sort: null,
  },
  file: {
    bulletGroupId: null,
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
    modelSubBullet: [{ bulletType: "1" }],
    subBulletList: [],
    sort: null,
  },
  table: {
    bulletGroupId: null,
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
    modelSubBullet: [{ bulletType: "1" }],
    subBulletList: [],
    sort: null,
  },
};

function bulletListSort() {
  props.data_model.bulletList.forEach((group, group_index) => {
    const newGroupId = group_index + 1;

    group.bulletGroupId = newGroupId;
    group.modelList.forEach((bullet, bulletIndex) => {
      bullet.bulletGroupId = newGroupId;
      bullet.sort = bulletIndex + 1;
    });
  });
}

const lv1Add = (dataSrc, dataIndex, addItem) => {
  if (addItem === "bullet") {
    const newBullet = structuredClone(standard_bulletGroup);
    // props.data_model.bulletList.splice(dataIndex + 1, 0, newBullet);
    props.data_model.bulletList.push(newBullet)
    bulletListSort();

    return;
  }

  const targetBullet = structuredClone(standard_bullet[addItem]);
  // dataSrc.modelList.splice(0, 0, targetBullet);
  dataSrc.modelList.push(targetBullet)
};

const lv1Delete = (dataSrc, dataIndex) => {
  dataSrc.splice(dataIndex, 1);
};

const lv2Add = (dataSrc, dataIndex, addItem) => {
  if (addItem === "subBullet") {
    if (dataSrc[dataIndex].subBulletList?.length) return;

    dataSrc[dataIndex].hasSubBullet = true;
    return;
  }

  const targetBullet = structuredClone(standard_bullet[addItem]);
  dataSrc.push({
    ...targetBullet,
    bulletGroupId: dataSrc[0].bulletGroupId,
  });
  // dataSrc.splice(dataIndex + 1, 0, {
  //   ...targetBullet,
  //   bulletGroupId: dataSrc[0].bulletGroupId,
  // });

  bulletListSort();
};

const lv2Delete = (dataSrc, dataIndex) => {
  dataSrc.splice(dataIndex, 1);

  bulletListSort();
};
</script>

<template>
  <!-- :showDropdown="true" -->
  <LiModel_UI
    dropdown
    dropdownSec="1s"
    minHeight="7rem"
    :afterSpace="data_model.afterSpace"
    :showDropdown="data_model.showDropdown"
    @afterSpace="(value) => (data_model.afterSpace = value)"
    @delete="$emit('delete')"
    @showDropdown="(value) => (data_model.showDropdown = value)"
  >
    <template #modelTitle>清單模組</template>

    <template #default>
      <div class="selectBox">
        <label>
          <select v-model="data_model.bulletBorderType" @change="tableDataSort">
            <option
              v-for="item in dropdown_bullet"
              :key="item.value"
              :value="item.value"
            >
              {{ item.name }}
              <span class="selectNull">{{ item.info }}</span>
            </option>
          </select>
          <b>
            <Icons name="rightArrow" />
          </b>
        </label>
      </div>

      <p class="rowLine" />
      <!-- <p class="smTitle">層級一</p> -->

      <!-- <pre>{{ data_model }}</pre> -->
      <ul class="bullet_list">
        <template
          v-for="(group, group_index) in data_model.bulletList"
          :key="group.bulletGroupId"
        >
          <li class="bullet sub_block_wrapper inner_block pos_r">
            <!-- <pre>{{ group }}</pre> -->
            <div class="li_header">
              <p class="sTitle modal_sTitle">層級一</p>
              <!-- <p class="bullet_number">
                {{ group_index + 1 }}
              </p> -->

              <div class="icon_wrapper">
                <VMenu
                  :triggers="['click']"
                  :popperTriggers="['click']"
                  placement="bottom"
                >
                  <Icons name="plus_circle" class="circle c_add" />

                  <template #popper>
                    <BulletAddDropdown
                      @lv1Add="(addItem) => lv1Add(group, group_index, addItem)"
                    />
                  </template>
                </VMenu>

                <!-- v-if="data_model.bulletList.length > 1" -->
                <Icons
                  name="delete_circle"
                  class="circle c_delete"
                  :class="{ disabled: data_model.bulletList.length <= 1 }"
                  @click="lv1Delete(data_model.bulletList, group_index)"
                />
              </div>
            </div>

            <div class="editRCBox" v-if="group_index === 0">
              <template v-for="option in radio_m_subBullet" :key="option.value">
                <label class="radio">
                  <input
                    type="radio"
                    :value="option.value"
                    v-model="data_model.bulletType"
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

            <ul class="bullet_content">
              <BulletSubList
                level="lv2"
                :data_subBullet="group.modelList"
                :disabled="disabled"
                @lv2Add="
                  (addItem, itemIndex) =>
                    lv2Add(group.modelList, itemIndex, addItem)
                "
                @lv2Delete="
                  (itemIndex) => lv2Delete(group.modelList, itemIndex)
                "
              />
            </ul>
          </li>
        </template>
      </ul>
    </template>
  </LiModel_UI>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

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

.icon_wrapper {
  position: absolute;
  inset: 0.5rem 0.375rem auto auto;
  inset: 0.375rem 0.3125rem auto auto;
  display: flex;
}

.bullet_list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.bullet {
  padding-top: 1rem !important;

  .li_header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .bullet_number {
      display: flex;
      justify-content: center;
      align-items: center;

      width: 1.125rem;
      width: 1.5rem;
      aspect-ratio: 1;
      font-size: 0.875rem;

      border-radius: 50%;
      background-color: $org2;
      color: #fff;
    }

    .icon_wrapper {
      position: relative;
      inset: unset;
    }
  }

  // .sub_bullet_list {
  //   > li {
  //     & + li {
  //       margin-top: 1.25rem;
  //     }
  //   }
  //   // display: flex;
  //   // flex-direction: column;
  //   // gap: 1rem;
  // }
}
</style>
