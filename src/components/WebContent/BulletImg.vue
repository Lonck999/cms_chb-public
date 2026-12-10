<script setup>
import { useWebContent } from "@/stores/WebContent";
import { useFileStore } from "@/stores/File";
import { useGeneralStore } from "@/stores/General.js";

import Icons from "@/components/icons/Icons.vue";
import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";

import BulletSubList from "@/components/WebContent/BulletSubList.vue";
import BulletAddDropdown from "@/components/WebContent/BulletAddDropdown.vue";

import { Base64 } from "@/assets/Javascript/index.js";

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

const store_general = useGeneralStore();
const { numberOnlyNoPoint } = store_general;

const store_content = useWebContent();
const { radio_m_subBullet, standard_lv3Bullet } =
  store_content;

const store_file = useFileStore();
const {
  img_sizeLimit,
  img_supported,
  img_typeErrMsg,
  img_sizeErrMsg,
  img_typeMsg,
  Fn_upload_withErr,
  Fn_delete_withErr,
} = store_file;

const standard_lv4Bullet = {
  model: "edit", // table
  tableType: "6",
  modelBulletTableHeads: [],
  modelBulletTableTrs: [],
  editorContent: "",
  sort: null,
};

const imgUpload = async (event, dataStore) => {
  const file = event?.target?.files?.[0];

  if (!file?.name) return imgDelete(dataStore);
  if (file?.size > img_sizeLimit) {
    dataStore.errMsg = img_sizeErrMsg;
    return;
  }

  if (!img_supported.includes(file?.name.split(".").at(-1))) {
    dataStore.errMsg = img_typeErrMsg;
    return;
  }

  const previewUrl = await Base64(file);
  imgDelete(dataStore); // will check id in fileDelete
  dataStore.fileId = 0;
  dataStore.fileName = file.name;
  dataStore.filePath = previewUrl;
  dataStore.fileBase64String = await Base64(file);
  dataStore.errMsg = "";
};

const imgDelete = (dataStore) => {
  dataStore.fileId = 0;
  dataStore.fileName = "";
  dataStore.filePath = "";
  dataStore.fileType = "";
  dataStore.fileBase64String = "";
  dataStore.errMsg = "";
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

  dataSrc.push({...targetLv3Bullet})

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

const lv4Add = (dataSrc, dataIndex, addItem, lv4Index,all) => {
  const targetLv4Bullet = structuredClone(standard_lv4Bullet);
  // dataSrc[lv4Index - 1].modelBulletTables.splice(dataIndex, 0, {
  //   ...targetLv4Bullet,
  // });

  dataSrc[lv4Index - 1].modelBulletTables.push({ ...targetLv4Bullet})
  lv3BulletSort(dataSrc[lv4Index - 1].modelBulletTables);
};

const lv4Delete = (dataSrc, dataIndex, originData) => {
  dataSrc.modelSubBullet = [];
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
    <template #modelTitle>圖片模組</template>

    <template #default>
      <div class="imgWrapper">
        <div class="imgUpBox plural">
          <label class="imgUp">
            <div
              :class="{
                error: data_model.errMsg,
                show_img_preview: data_model.filePath,
              }"
            >
              <input
                type="file"
                @change="imgUpload($event, data_model)"
                accept=".jpg,.jpeg,.png,.webp"
              />
              <!-- @change="imgUpload_bullet($event)" -->

              <p v-if="!data_model.filePath">
                <span>選取圖片上傳</span>
                <span>點擊瀏覽您的檔案</span>
              </p>
              <img v-else :src="data_model.filePath" alt="upload preview" />
              <!-- <img v-else :src="data_model.filePath" alt="upload preview" /> -->
            </div>

            <p v-if="data_model.filePath" class="remind">
              {{ data_model.fileName }}
            </p>

            <b v-else class="remind">
              檔案大小限制
              {{ img_sizeLimit / 1024 / 1024 }}Mb，限
              {{ img_typeMsg }}
            </b>
          </label>

          <p class="errorMessage" v-show="data_model.errMsg">
            {{ data_model.errMsg }}
          </p>

          <div v-show="data_model?.filePath" class="btnBox">
            <button
              type="button"
              class="btn redLight"
              @click="imgDelete(data_model)"
            >
              <Icons name="delete_circle" />刪除
            </button>
          </div>
        </div>

        <div class="imgInfoBox">
          <div class="titleBox mb-0d5rem">
            <p class="ssTitle w-auto">圖片描述</p>

            <div class="icon_wrapper">
              <label class="imgWidth">
                比例
                <input
                  type="text"
                  v-model="data_model.imgWidth"
                  placeholder="100"
                  maxlength="3"
                  @input="numberOnlyNoPoint($event)"
                />
              </label>

              <Icons
                name="align_left"
                :class="{
                  focus: data_model.imgAlign === 'left',
                }"
                @click="data_model.imgAlign = 'left'"
              />
              <Icons
                name="align_center"
                class="icon_center"
                :class="{
                  focus: data_model.imgAlign === 'center',
                }"
                @click="data_model.imgAlign = 'center'"
              />
              <Icons
                name="align_right"
                :class="{
                  focus: data_model.imgAlign === 'right',
                }"
                @click="data_model.imgAlign = 'right'"
              />
            </div>
          </div>

          <label class="textType">
            <input
              v-model="data_model.fileReplaceText"
              type="text"
              placeholder="圖片描述"
            />
          </label>
        </div>
      </div>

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
