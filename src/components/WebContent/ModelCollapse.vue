<script setup>
import { ref } from "vue";
import { useGeneralStore } from "@/stores/General.js";
import { useFileStore } from "@/stores/File";

import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";
import Icons from "@/components/icons/Icons.vue";
import CKEditor_Lite from "@/components/editor/CKEditor_Lite.vue";
import { Base64 } from "@/assets/Javascript/index.js";

const props = defineProps({
  data_model: Object,
  dropdown_title: Array,
});

defineEmits(["delete", "imgUpload", "imgDelete"]);

const store_file = useFileStore();
const {
  img_sizeLimit,
  img_supported,
  img_typeErrMsg,
  img_sizeErrMsg,
  img_typeMsg,
} = store_file;

const standard_m_collapseSections = {
  title: "",
  subtitle: "",
  remark: "",
  contentTitle: "",

  fileBase64String: "",
  fileReplaceText: "",
  fileName: "",

  modelCollapseSubContents: [
    {
      subTitle: "",
      content: "",
      sort: 1,
    },
  ],
};
const standard_m_collapseContent = {
  subTitle: "",
  content: "",
  sort: null,
};

const addSubBlock = () => {
  props.data_model.modelCollapseSections.push(
    structuredClone(standard_m_collapseSections)
  );
};

const addSubContent = (lv1) => {
  lv1.modelCollapseSubContents.push(
    structuredClone(standard_m_collapseContent)
  );
};

const imgUpload = async (event, dataStore) => {
  const file = event?.target?.files?.[0];
  const previewUrl = await Base64(file);

  if (!file?.name) return imgDelete(dataStore);
  if (file?.size > img_sizeLimit) {
    dataStore.errMsg = img_sizeErrMsg;
    return;
  }

  if (!img_supported.includes(file?.name.split(".").at(-1))) {
    dataStore.errMsg = img_typeErrMsg;
    return;
  }

  imgDelete(dataStore); // will check id in fileDelete
  dataStore.fileName = file.name;
  dataStore.fileId = 0;
  dataStore.filePath = previewUrl;
  dataStore.fileBase64String = await Base64(file);
  dataStore.errMsg = "";
};

const imgDelete = (dataStore) => {
  dataStore.fileName = "";
  dataStore.fileId = 0;
  dataStore.filePath = "";
  dataStore.fileBase64String = "";
  dataStore.errMsg = "";
};

const editorTrans = (dataSrc, dataStore, target) => {
  if (typeof dataSrc !== "string") return;
  dataStore[target] = dataSrc;
};
</script>

<template>
  <LiModel_UI
    dropdown
    dropdownSec="1s"
    :afterSpace="data_model.afterSpace"
    :showDropdown="data_model.showDropdown"
    @afterSpace="(value) => (data_model.afterSpace = value)"
    @delete="$emit('delete')"
    @showDropdown="(value) => (data_model.showDropdown = value)"
  >
    <template #modelTitle>圖文收合</template>

    <template #default>
      <template
        v-for="(lv1, lv1Index) in data_model.modelCollapseSections"
        :key="lv1Index"
      >
        <p v-if="lv1Index > 0" class="rowLine" />

        <div class="sub_block">
          <p class="ssTitle">標題</p>

          <label class="textType">
            <input v-model="lv1.title" type="text" placeholder="標題名稱" />
          </label>
        </div>

        <div class="sub_block">
          <p class="ssTitle">副標題</p>

          <label class="textType">
            <input v-model="lv1.subtitle" type="text" placeholder="標題名稱" />
          </label>
        </div>

        <div class="sub_block">
          <p class="ssTitle">備註</p>

          <label class="textType">
            <input v-model="lv1.remark" type="text" placeholder="備註" />
          </label>
        </div>

        <div class="sub_block">
          <p class="ssTitle">內文標題</p>

          <label class="textType">
            <input
              v-model="lv1.contentTitle"
              type="text"
              placeholder="內文標題"
            />
          </label>
        </div>

        <div
          class="sub_block_wrapper inner_block has_deleteIcon"
          v-for="(lv2, lv2_index) in lv1.modelCollapseSubContents"
          :key="lv2_index"
        >
          <Icons
            v-if="lv1.modelCollapseSubContents?.length > 1"
            name="delete_circle"
            @click="lv1.modelCollapseSubContents.splice(lv2_index, 1)"
          />

          <div class="sub_block">
            <p class="ssTitle">內文副標{{ lv2_index + 1 }}</p>

            <label class="textType">
              <input
                v-model="lv2.subTitle"
                type="text"
                :placeholder="`內文副標${lv2_index + 1}`"
              />
            </label>
          </div>

          <div class="sub_block">
            <p class="ssTitle">內文內容</p>

            <CKEditor_Lite
              :modelValue="lv2.content"
              @update:modelValue="
                (newValue) => editorTrans(newValue, lv2, 'content')
              "
            />
          </div>

          <div
            v-show="lv2_index === lv1.modelCollapseSubContents.length - 1"
            class="addList blue"
            @click.prevent="addSubContent(lv1)"
          >
            <button class="btn_add">新增內文</button>
          </div>
        </div>

        <div class="sub_block">
          <div class="imgWrapper">
            <div class="imgUpBox plural">
              <label class="imgUp">
                <div
                  :class="{
                    error: lv1.errMsg,
                    show_img_preview: lv1.filePath,
                  }"
                >
                  <input
                    type="file"
                    @change="imgUpload($event, lv1)"
                    accept=".jpg,.jpeg,.png,.webp"
                  />

                  <p v-if="!lv1.filePath">
                    <span>選取圖片上傳</span>
                    <span>點擊瀏覽您的檔案</span>
                  </p>
                  <img v-else :src="lv1.filePath" alt="upload preview" />
                </div>

                <p v-if="lv1.filePath" class="remind">
                  {{ lv1.fileName }}
                </p>

                <b v-else class="remind">
                  檔案大小限制
                  {{ img_sizeLimit / 1024 / 1024 }}Mb，限 {{ img_typeMsg }}。
                  圖片建議尺寸：200 x 297
                </b>
              </label>

              <p class="errorMessage" v-show="lv1.errMsg">
                {{ lv1.errMsg }}
              </p>

              <div v-show="lv1?.filePath" class="btnBox">
                <a
                  href="javascript:;"
                  class="btn redLight"
                  @click="imgDelete(lv1)"
                >
                  <Icons name="delete_circle"></Icons>刪除
                </a>
              </div>
            </div>

            <div class="imgInfoBox">
              <div class="titleBox mb-0d5rem">
                <p class="ssTitle">圖片描述</p>
              </div>

              <label class="textType">
                <input
                  v-model="lv1.fileReplaceText"
                  type="text"
                  placeholder="圖片描述"
                />
              </label>
            </div>
          </div>
        </div>
      </template>

      <p class="rowLine" />

      <div class="addList" @click.prevent="addSubBlock()">
        <button class="btn_add">新增內容</button>
      </div>
    </template>
  </LiModel_UI>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped>
// @use "@/assets/style/parameter.scss" as *;
</style>
