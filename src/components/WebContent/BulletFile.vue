<script setup>
import { onMounted, onUnmounted, ref } from "vue";
import { useWebContent } from "@/stores/WebContent";
import { useFileStore } from "@/stores/File";

import Icons from "@/components/icons/Icons.vue";
import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";
import FileUploadBoxSmall from "@/components/upload/FileUploadBoxSmall.vue";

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

const store_file = useFileStore();
const {
  file_sizeLimit,
  file_supported,
  file_typeErrMsg,
  file_sizeErrMsg,
  file_typeMsg,
  Fn_upload_withErr,
  Fn_upload,
} = store_file;

const store_content = useWebContent();
const {
  dropdown_m_file,
  radio_m_subBullet,
  standard_lv3Bullet,
} = store_content;

onMounted(() => {
  dataTrans();
});

function dataTrans() {
  props.data_model.modelBulletFileLists.forEach((item) => {
    if (item.fileName) {
      item.fileType = item.fileName.split(".").at(-1);
    } else {
      item.fileType = "";
    }
  });
}

onUnmounted(() => {
  intURLList();
});

// create object url trick -------
const url_list = ref([]);
const intURLList = () => {
  url_list.value.forEach((item) => window.URL.revokeObjectURL(item));
};

// const fileUpload_bullet = (event, dataStore) => {
//   const res = Fn_upload_withErr(
//     event,
//     file_sizeLimit,
//     file_sizeErrMsg,
//     file_supported,
//     file_typeErrMsg,
//     dataStore
//   );
// };

const standard_m_file = {
  fileBase64String: "",
  fileReplaceText: "",
  fileName: "",
  sort: null,

  errMsg: "",
};

const standard_lv4Bullet = {
  model: "edit", // table
  tableType: "6",
  modelBulletTableHeads: [],
  modelBulletTableTrs: [],
  editorContent: "",
  sort: null,
};

const fileUpload = async (event, target, index) => {
  // const target = props.modelFileLists[index];
  const file = event?.target?.files?.[0];

  if (!file) return fileDelete(target);
  if (file?.size > file_sizeLimit) {
    target.fileName = "";
    target.fileType = "";
    target.filePath = "";
    target.fileBase64String = "";
    target.errMsg = file_sizeErrMsg;
    return;
  }
  if (!file_supported.includes(file?.name.split(".").at(-1))) {
    target.fileName = "";
    target.fileType = "";
    target.filePath = "";
    target.fileBase64String = "";
    target.errMsg = file_typeErrMsg;
    return;
  }

  url_list.value[index] = await Base64(file);
  target.filePath = url_list.value[index];

  target.fileId = 0;
  target.fileName = file.name;
  target.fileType = file.name.split(".").at(-1);
  target.fileBase64String = await Base64(event.target.files[0]);
  target.errMsg = "";
};

const fileDelete = (dataStore) => {
  dataStore.fileId = 0;
  dataStore.fileName = "";
  dataStore.filePath = "";
  dataStore.fileType = "";
  dataStore.fileBase64String = "";
};

const addFileBlock = () => {
  props.data_model.modelBulletFileLists.push(
    JSON.parse(JSON.stringify(standard_m_file))
  );
};

const deleteFileBlock = (index) => {
  props.data_model.modelBulletFileLists.splice(index, 1);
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

  dataSrc.push({ ...targetLv3Bullet });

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
    <template #modelTitle>文件下載</template>

    <template #default>
      <div class="selectBox disabled">
        <label>
          <!-- <select @change="$emit('titleType', $event.target.value)"> -->
          <select v-model="data_model.fileType">
            <option
              v-for="item in dropdown_m_file"
              :key="item.value"
              :value="item.value"
            >
              {{ item.name }}
              <span class="selectNull">{{ item.info }}</span>
            </option>
          </select>
          <!-- <b><Icons name="rightArrow" /></b> -->
        </label>
      </div>

      <template
        v-for="(item, itemIndex) in data_model.modelBulletFileLists"
        :key="item"
      >
        <div class="fileBox">
          <div class="fileItem">
            <div class="left">
              <p class="ssTitle mb-0d5rem">文件顯示名稱</p>

              <label class="textType">
                <input
                  v-model="item.fileReplaceText"
                  type="text"
                  placeholder="顯示名稱"
                />
              </label>
            </div>

            <FileUploadBoxSmall
              class="col-lg-6"
              :dataStore="item"
              :errorStatus="!!item.errMsg"
              :fileSizeLimit="file_sizeLimit"
              :fileTypeMsg="file_typeMsg"
              @fileUpload="(event) => fileUpload(event, item, itemIndex)"
              @fileDelete="fileDelete(item)"
            />

            <!-- <div class="imgUpBox plural file col-lg-6 small">
              <label class="imgUp only">
                <div :class="{ error: item.errMsg }">
                  <input
                    type="file"
                    name="filename"
                    accept=".jpg,.jpeg,.png,.gif,.xlsx,.pdf,.docx,.ppt"
                    @change="fileUpload_bullet($event, item)"
                  />
                  <p v-if="!item.fileName">
                    <span>選取檔案上傳</span>
                    <span>點擊瀏覽您的檔案</span>
                  </p>
                  <p class="inside" v-else>
                    {{ item.fileName }}
                  </p>

                  <a
                    v-show="item.fileName"
                    href="javascript:;"
                    title="刪除"
                    class="del"
                    @click="fileDelete(item)"
                  >
                    <Icons name="delete_circle" />
                  </a>
                </div>
              </label>
            </div> -->

            <div
              :class="{ noTouch: data_model.modelBulletFileLists?.length <= 1 }"
              class="btnBox"
              @click="deleteFileBlock(itemIndex)"
            >
              <button type="button" class="btn grayLight">
                <Icons name="delete_circle" />
              </button>
            </div>
          </div>

          <p class="errorMessage nowrap" v-show="item.errMsg">
            {{ item.errMsg }}
          </p>
        </div>
      </template>

      <div class="addList" @click="addFileBlock()">
        <button type="button" class="btn_add">新增文件</button>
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
