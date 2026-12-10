<script setup>
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";

import { useFileStore } from "@/stores/File";
import { usePreview } from "@/stores/Preview";

import Icons from "@/components/icons/Icons.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";

const router = useRouter();
const props = defineProps({
  errorMessage: String,
  dataStore: Object,
  fieldName: String,
  errorStatus: Boolean,
  fileSizeLimit: { type: Number, default: 31457280 },
  fileTypeMsg: {
    type: String,
    default: ".jpg, .jpeg, .png, .pdf, .doc, .docx, .txt",
  },
});
defineEmits(["fileUpload", "fileDelete"]);

const store_preview = usePreview();
const { postFileTempParam, fileTempUrl, deleteFileTempParam } =
  storeToRefs(store_preview);
const { getFileTemp, deleteFileTemp } = store_preview;

onMounted(async () => {
  await deleteFile();
});

const deleteFile = async () => {
  if (sessionStorage.getItem("pdfName")) {
    deleteFileTempParam.value.fileName = sessionStorage.getItem("pdfName");
    sessionStorage.removeItem("pdfName");

    document.querySelector("body").classList.add("play", "load");
    await deleteFileTemp();
    document.querySelector("body").classList.remove("play", "load");
  }
};

const fileDownload = async () => {
  await deleteFile();
  if (props.dataStore.fileType === "pdf" && props.dataStore.fileBase64String) {
    postFileTempParam.value.fileBase64String = props.dataStore.fileBase64String;
    postFileTempParam.value.fileName = props.dataStore.fileName;

    document.querySelector("body").classList.add("play", "load");
    await getFileTemp();
    document.querySelector("body").classList.remove("play", "load");

    sessionStorage.setItem("pdfName", fileTempUrl.value.fileName);

    const windowName = `newWindow${Date.now()}`;
    window.open(fileTempUrl.value.filePath, windowName);
  } else {
    window.open(props.dataStore.filePath, "_blank");
  }
};
</script>

<template>
  <div class="upload_wrapper plural file">
    <slot name="boxTitle"></slot>

    <label class="upload_box">
      <div class="upload" :class="{ errorType: errorStatus }">
        <Field
          v-if="fieldName"
          type="file"
          :accept="fileTypeMsg"
          :name="fieldName"
          @change="$emit('fileUpload', $event)"
        />

        <input
          v-else
          type="file"
          :accept="fileTypeMsg"
          @change="$emit('fileUpload', $event)"
        />

        <div class="preShow">
          <p>選取檔案上傳</p>
          <p>點擊瀏覽您的檔案</p>
        </div>
      </div>

      <p class="remind pt-0d75rem">
        檔案大小限制 {{ fileSizeLimit / 1024 / 1024 }}Mb，限
        {{ fileTypeMsg }}
      </p>
    </label>

    <slot name="errorMessage"></slot>

    <div class="showFileBox" v-show="dataStore?.fileName">
      <ul>
        <li :class="dataStore?.fileType">
          <a
            :href="dataStore?.filePath"
            target="_blank"
            :download="dataStore?.fileName"
            class="name"
            @click.prevent="fileDownload()"
          >
            <b>{{ dataStore?.fileName }}</b>
          </a>
          <a
            href="javascript:;"
            title="刪除"
            class="del"
            @click="$emit('fileDelete', dataStore)"
          >
            <Icons name="delete_circle" />
          </a>
        </li>
      </ul>

      <div class="btnBox">
        <router-link
          to=""
          title="刪除"
          @click="$emit('fileDelete', dataStore)"
          class="btn redLight"
        >
          <Icons name="delete_circle" />
          刪除
        </router-link>
      </div>
    </div>
  </div>
</template>

<!-- <style lang="scss" scoped src="@/assets/style/edit.scss" /> -->
<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

// general ---
// .sTitle {
//   width: 100%;
//   display: block;
//   color: var(--mainColorLight);
//   font-weight: bold;

//   b {
//     font-size: $f13;
//     padding: 6px 0;
//     display: block;
//     color: $yellow;
//     font-weight: normal;
//   }
// }

.remind {
  font-size: 0.8125rem;
  color: var(--mainColorLightToLight);
}

.upload_wrapper {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  // gap: 0.75rem;
  // width: 100%;

  .upload_box {
    position: relative;

    // display: flex;
    // flex-direction: column;

    .upload {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;

      width: 100%;
      height: 120px;

      border: 1px dashed var(--mainColorGrayDDDToDeepLight);
      border-radius: 8px;

      background: var(--mainColorGrayEEEToDark400Op20)
        url("@/assets/images/img/uploadfile.svg") no-repeat right 77.5% center;
      background-size: 80px;

      cursor: pointer;
      transition: opacity 0.15s ease-out;

      @include rwd1023 {
        background: var(--mainColorGrayEEEToDark400Op20)
          url("@/assets/images/img/uploadfile.svg") no-repeat right 80% center;
        background-size: 80px;
      }

      @include rwd767 {
        height: 100px;
        background: var(--mainColorGrayEEEToDark400Op20)
          url("@/assets/images/img/uploadfile.svg") no-repeat right 85% center;
        background-size: 80px;
      }

      &.errorType {
        background-color: rgba($red, 0.025);
        border: 2px dashed $red;
      }

      &:hover {
        opacity: 0.75;
      }

      input {
        pointer-events: none;
        display: none;
        // opacity: 0;
        // width: 0;
        // height: 0;
      }

      .preShow {
        width: 100%;
        padding: 0 12px 0 55%;

        @include rwd767 {
          padding: 0 0 0 52.5%;
        }

        p {
          &:nth-of-type(1) {
            font-size: $f20;
            font-weight: bolder;
          }

          &:nth-of-type(2) {
            margin-top: 0.5rem;
            color: var(--mainColorLightToLight);
            font-size: $f14;
            text-overflow: ellipsis;
            white-space: nowrap;
            overflow: hidden;
          }
        }
      }

      .btnBox {
        justify-content: flex-start;
        width: 100%;
        padding: 8px 0 0 0;
      }
    }

    // div {

    // &.only {
    //   > div {
    //     position: relative;
    //     padding: 0 1rem;

    //     > .del {
    //       position: absolute;
    //       right: 6px;
    //       top: 6px;

    //       :deep(svg) {
    //         width: 16px;
    //         height: 16px;
    //         fill: rgba(#000, 0.3);
    //         transition: $trOp;

    //         &:hover {
    //           // opacity: 1;
    //           fill: rgba(#000, 1);
    //         }
    //       }
    //     }
    //   }
    // }
  }

  .showFileBox {
    width: 100%;
    padding: 16px 0 0 0;

    ul {
      @include flex($jc: flex-start);
      gap: 4px 16px;
      padding: 0 0 8px 0;
      li {
        width: calc((100% - 16px) / 2);
        @include flex($jc: flex-start, $fw: nowrap);
        gap: 0 4px;
        position: relative;

        @include rwd767 {
          width: 100%;
        }

        &.jpg,
        &.jpeg,
        &.png,
        &.gif {
          a {
            &.name {
              background: url("@/assets/images/file/ic_img.svg") no-repeat left
                8px center;
              background-size: 40px;
            }
          }
        }

        &.pdf {
          a {
            &.name {
              background: url("@/assets/images/file/ic_pdf.svg") no-repeat left
                8px center;
              background-size: 40px;
            }
          }
        }

        &.ppt,
        &.pptx {
          a {
            &.name {
              background: url("@/assets/images/file/ic_power_point.svg")
                no-repeat left 8px center;
              background-size: 40px;
            }
          }
        }

        &.docx,
        &.doc {
          a {
            &.name {
              background: url("@/assets/images/file/ic_word.svg") no-repeat left
                8px center;
              background-size: 40px;
            }
          }
        }

        &.xlsx,
        &.xls {
          a {
            &.name {
              background: url("@/assets/images/file/ic_excel.svg") no-repeat
                left 8px center;
              background-size: 40px;
            }
          }
        }

        &.mp3 {
          a.name {
            background: url("@/assets/images/file/ic_mp3.svg") no-repeat left
              12px center;
            background-size: 30px;
          }
        }

        a {
          &.name {
            @include flex($jc: flex-start);
            height: 72px;
            border: 1px dashed var(--mainColorGrayDDDToDeepLight);
            padding: 0 24px 0 56px;
            border-radius: 8px;
            color: var(--mainColorLightToLight);
            font-size: $f15;
            width: 100%;

            b {
              display: -webkit-box;
              -webkit-box-orient: vertical;
              -webkit-line-clamp: 2;
              overflow: hidden;
              word-wrap: break-word;
            }
          }

          &.del {
            position: absolute;
            right: 6px;
            top: 6px;

            :deep(svg) {
              width: 16px;
              height: 16px;
              fill: rgba(#000, 0.3);
              transition: $trOp;

              &:hover {
                opacity: 0.75;
              }
            }
          }
        }
      }
    }
  }
}
</style>
