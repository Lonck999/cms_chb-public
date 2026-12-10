<script setup>
import { ref } from "vue";
import { useFileStore } from "@/stores/File";
import { useGeneralStore } from "@/stores/General.js";

import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";
import Icons from "@/components/icons/Icons.vue";
import CKEditor_Lite from "@/components/editor/CKEditor_Lite.vue";

const props = defineProps({
  data_model: Object,
  dropdown_title: Array,
});

defineEmits(["delete", "imgUpload", "imgDelete"]);

const store_general = useGeneralStore();
const { numberOnlyNoPoint } = store_general;

const store_file = useFileStore();
const { img_sizeLimit, img_typeMsg } = store_file;

const editorTrans = (dataSrc, dataStore, target) => {
  if (typeof dataSrc !== "string") return;
  dataStore[target] = dataSrc;
};
</script>

<template>
  <LiModel_UI
    dropdown
    minHeight="15rem"
    dropdownSec="1s"
    :afterSpace="data_model.afterSpace"
    :showDropdown="data_model.showDropdown"
    @afterSpace="(value) => (data_model.afterSpace = value)"
    @delete="$emit('delete')"
    @showDropdown="(value) => (data_model.showDropdown = value)"
  >
    <template #modelTitle>圖文模組</template>

    <template #default>
      <div class="RCBox">
        <div class="editRCBox">
          <label class="radio">
            <input
              type="radio"
              :value="true"
              v-model="data_model.imgAlignLeft"
            />
            <b></b>
            左圖右文
          </label>
          <label class="radio">
            <input
              type="radio"
              :value="false"
              v-model="data_model.imgAlignLeft"
            />
            <b></b>
            右圖左文
          </label>
        </div>
      </div>

      <div class="sub_block">
        <p class="ssTitle">標題模組</p>

        <div class="selectBox">
          <label>
            <select v-model="data_model.titleType">
              <option
                v-for="item in dropdown_title"
                :key="item.value"
                :value="item.value"
              >
                {{ item.name }}
                <span class="selectNull">{{ item.info }}</span>
              </option>
            </select>
            <b><Icons name="rightArrow"></Icons></b>
          </label>
        </div>

        <label class="textType">
          <input
            v-model="data_model.title"
            type="text"
            placeholder="標題名稱"
          />
        </label>
      </div>

      <div class="sub_block">
        <p class="ssTitle">內文模組</p>
        <CKEditor_Lite
          :modelValue="data_model.content"
          @update:modelValue="
            (newValue) => editorTrans(newValue, data_model, 'content')
          "
        />
      </div>

      <div class="sub_block">
        <p class="ssTitle">圖片模組</p>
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
                  @change="$emit('imgUpload', $event)"
                  accept=".jpg,.jpeg,.png,.webp"
                />

                <p v-if="!data_model.filePath">
                  <span>選取圖片上傳</span>
                  <span>點擊瀏覽您的檔案</span>
                </p>
                <img v-else :src="data_model.filePath" alt="upload preview" />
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
              <a
                href="javascript:;"
                class="btn redLight"
                @click="$emit('imgDelete')"
              >
                <Icons name="delete_circle"></Icons>刪除
              </a>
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
                    placeholder="33.3"
                    maxlength="3"
                    @input="numberOnlyNoPoint($event)"
                  />
                </label>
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
      </div>
    </template>
  </LiModel_UI>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
