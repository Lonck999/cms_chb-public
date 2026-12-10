<script setup>
import { onMounted, onUnmounted, ref } from "vue";
import { useFileStore } from "@/stores/File";

import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";
import Icons from "@/components/icons/Icons.vue";
import FileUploadBoxSmall from "@/components/upload/FileUploadBoxSmall.vue";

import { Base64 } from "@/assets/Javascript/index.js";

const props = defineProps({
  data_model: Object,
  dropdown_file: Array,
});

defineEmits(["delete", "imgUpload", "imgDelete"]);

const store_file = useFileStore();
const {
  file_sizeLimit,
  file_supported,
  file_typeErrMsg,
  file_sizeErrMsg,
  file_typeMsg,
  intPrimaryKey,
  postFileUpload,
  postFileDelete,
  Fn_upload,
} = store_file;

onMounted(() => {
  dataTrans();
});

function dataTrans() {
  props.data_model.modelFileLists.forEach((item) => {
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

const standard_m_file = {
  fileBase64String: "",
  fileReplaceText: "",
  fileName: "",
  filePath: "",
  fileType: "",
  sort: null,

  errMsg: "",
};

// create object url trick -------
const url_list = ref([]);
const intURLList = () => {
  url_list.value.forEach((item) => window.URL.revokeObjectURL(item));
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
  props.data_model.modelFileLists.push(
    JSON.parse(JSON.stringify(standard_m_file))
  );
};

const deleteFileBlock = (index) => {
  props.data_model.modelFileLists.splice(index, 1);
};
</script>

<template>
  <LiModel_UI
    dropdown
    minHeight="7rem"
    dropdownSec="1s"
    :showDropdown="data_model.showDropdown"
    :afterSpace="data_model.afterSpace"
    @afterSpace="(value) => (data_model.afterSpace = value)"
    @delete="$emit('delete')"
    @showDropdown="(value) => (data_model.showDropdown = value)"
  >
    <template #modelTitle>文件下載</template>

    <template #default>
      <!-- <pre>{{ data_model }}</pre> -->

      <div class="selectBox disabled">
        <label>
          <!-- <select @change="$emit('titleType', $event.target.value)"> -->
          <select v-model="data_model.fileType">
            <option
              v-for="item in dropdown_file"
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
        v-for="(item, itemIndex) in data_model.modelFileLists"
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

            <div
              class="btnBox"
              :class="{ noTouch: data_model.modelFileLists?.length <= 1 }"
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
    </template>
  </LiModel_UI>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
