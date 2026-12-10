<script setup>
import { useGeneralStore } from "@/stores/General.js";
import { useFileStore } from "@/stores/File";

import LiModel_UI from "@/components/WebContent/LiModel_UI.vue";
import Icons from "@/components/icons/Icons.vue";

const props = defineProps({
  data_model: Object,
});

defineEmits(["delete", "imgUpload", "imgDelete"]);

const store_general = useGeneralStore();
const { numberOnlyNoPoint } = store_general;

const store_file = useFileStore();
const { img_sizeLimit, img_typeMsg } = store_file;
</script>

<template>
  <LiModel_UI
    :afterSpace="data_model.afterSpace"
    @afterSpace="(value) => (data_model.afterSpace = value)"
    @delete="$emit('delete')"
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
              <!-- <input
                type="file"
                @change="
                  Fn_upload($event, img_sizeLimit, img_supported, data_model)
                "
                accept=".jpg,.jpeg,.png,.webp"
              /> -->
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
            <!-- <button
              type="button"
              class="btn redLight"
              @click="Fn_delete(data_model)"
            >
              <Icons name="delete_circle" />刪除
            </button> -->
            <button
              type="button"
              class="btn redLight"
              @click="$emit('imgDelete')"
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
    </template>
  </LiModel_UI>
</template>

<style lang="scss" scoped src="@/assets/style/edit.scss"></style>
<style lang="scss" scoped></style>
