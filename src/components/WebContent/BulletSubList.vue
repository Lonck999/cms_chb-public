<script setup>
import { ref, watchEffect } from "vue";
import { useWebContent } from "@/stores/WebContent";

import CKEditor_Lite from "@/components/editor/CKEditor_Lite.vue";
import Icons from "@/components/icons/Icons.vue";
import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";

import BulletContent from "@/components/WebContent/BulletContent.vue";
import BulletFile from "@/components/WebContent/BulletFile.vue";
import BulletImg from "@/components/WebContent/BulletImg.vue";
import BulletLink from "@/components/WebContent/BulletLink.vue";
import BulletTable from "@/components/WebContent/BulletTable.vue";
import BulletEdit from "@/components/WebContent/BulletEdit.vue";
import BulletAddDropdown from "@/components/WebContent/BulletAddDropdown.vue";

const props = defineProps({
  data_subBullet: Array,
  level: {
    type: String,
    default: "",
  },
  disabled: Boolean,
});

defineEmits([
  "lv2Add",
  "lv2Delete",
  "lv3Add",
  "lv3Delete",
  "lv4Add",
  "lv4Delete",
]);

watchEffect(() => {});

const standard_lv4Bullet = {
  model: "edit", // table
  tableType: "6",
  modelBulletTableHeads: [],
  modelBulletTableTrs: [],
  editorContent: "",
  sort: null,
};

const lv4Add = (data, subIndex) => {
  const targetLv4Bullet = structuredClone(standard_lv4Bullet);
 data.push({...targetLv4Bullet})
  // data.splice(subIndex + 1, 0, { ...targetLv4Bullet });
  lv4Sort(data);
};

const lv4Delete = (data, subIndex) => {
  data.splice(subIndex, 1);
  lv4Sort(data);
};

const lv4Sort = (data) => {
  data.forEach((item, itemIndex) => {
    item.sort = itemIndex + 1;
  });
};
</script>

<template>
  <template
    v-for="(subBullet, subIndex) in data_subBullet"
    :key="subBullet.sort"
  >
    <BulletContent
      v-if="subBullet.model === 'content'"
      :level="level"
      :data_model="subBullet"
      @lv2Add="(addItem) => $emit('lv2Add', addItem, subIndex)"
      @lv2Delete="$emit('lv2Delete', subIndex)"
      @lv3Add="(addItem) => $emit('lv3Add', addItem, subIndex)"
      @lv3Delete="$emit('lv3Delete', subIndex)"
      @lv4Add="(addItem) => $emit('lv4Add', addItem, subIndex)"
      @lv4Delete="$emit('lv4Delete', subIndex, addItem)"
    />
    <BulletFile
      v-else-if="subBullet.model === 'file'"
      :data_model="subBullet"
      :level="level"
      @lv2Add="(addItem) => $emit('lv2Add', addItem, subIndex)"
      @lv2Delete="$emit('lv2Delete', subIndex)"
      @lv3Add="(addItem) => $emit('lv3Add', addItem, subIndex)"
      @lv3Delete="$emit('lv3Delete', subIndex)"
      @lv4Add="(addItem) => $emit('lv4Add', addItem, subIndex)"
      @lv4Delete="$emit('lv4Delete', subIndex)"
    />
    <BulletImg
      v-else-if="subBullet.model === 'img'"
      :data_model="subBullet"
      :level="level"
      @lv2Add="(addItem) => $emit('lv2Add', addItem, subIndex)"
      @lv3Add="(addItem) => $emit('lv3Add', addItem, subIndex)"
      @lv2Delete="$emit('lv2Delete', subIndex)"
      @lv3Delete="$emit('lv3Delete', subIndex)"
      @lv4Add="(addItem) => $emit('lv4Add', addItem, subIndex)"
      @lv4Delete="$emit('lv4Delete', subIndex)"
    />
    <BulletLink
      v-else-if="subBullet.model === 'link'"
      :data_model="subBullet"
      :level="level"
      @lv2Add="(addItem) => $emit('lv2Add', addItem, subIndex)"
      @lv3Add="(addItem) => $emit('lv3Add', addItem, subIndex)"
      @lv2Delete="$emit('lv2Delete', subIndex)"
      @lv3Delete="$emit('lv3Delete', subIndex)"
      @lv4Add="(addItem) => $emit('lv4Add', addItem, subIndex)"
      @lv4Delete="$emit('lv4Delete', subIndex)"
    />
    <BulletTable
      v-else-if="subBullet.model === 'table'"
      :data_model="subBullet"
      :level="level"
      :disabled="disabled"
      @lv2Add="(addItem) => $emit('lv2Add', addItem, subIndex)"
      @lv3Add="(addItem) => $emit('lv3Add', addItem, subIndex)"
      @lv2Delete="$emit('lv2Delete', subIndex)"
      @lv3Delete="$emit('lv3Delete', subIndex)"
      @lv4Add="(addItem) => $emit('lv4Add', addItem, subIndex)"
      @lv4Delete="$emit('lv4Delete', subIndex)"
    />

    <template v-else-if="subBullet.model === 'edit'">
      <!-- {{ subBullet,subIndex  }} -->
      <div class="ctrlBox">
        <span class="sTitle">編輯器</span>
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
                @lv4Add="lv4Add(data_subBullet, subIndex)"
              />
            </template>
          </VMenu>

          <Icons
            name="delete_circle"
            class="circle c_delete"
            @click="lv4Delete(data_subBullet, subIndex)"
          />
        </div>
      </div>

      <BulletEdit
        :data_model="subBullet"
        :level="level"
        :disabled="disabled"
        @lv4Add="(addItem) => $emit('lv4Add', addItem, subIndex)"
        @lv4Delete="$emit('lv4Delete', subIndex)"
      />
    </template>
  </template>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped src="@/assets/style/model_bullet.scss"></style>
<style lang="scss" scoped>
.ctrlBox.ctrlBox.ctrlBox {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;

  .sTitle {
    padding: 0.75rem;
  }
}
</style>
