<script setup>
import { ref } from "vue";

import { DocumentList, DocumentListProperties } from "@ckeditor/ckeditor5-list";
import Bold from "@ckeditor/ckeditor5-basic-styles/src/bold";
import BalloonEditor from "@ckeditor/ckeditor5-editor-balloon/src/ballooneditor";
import ClassicEditor from "@ckeditor/ckeditor5-editor-classic/src/classiceditor";

import Essentials from "@ckeditor/ckeditor5-essentials/src/essentials";
import Font from "@ckeditor/ckeditor5-font/src/font";

import Image from "@ckeditor/ckeditor5-image/src/image";
import ImageBlock from "@ckeditor/ckeditor5-image/src/imageblock";
import ImageCaption from "@ckeditor/ckeditor5-image/src/imagecaption";
import ImageResize from "@ckeditor/ckeditor5-image/src/imageresize";
import ImageResizeEditing from "@ckeditor/ckeditor5-image/src/imageresize/imageresizeediting";
import ImageResizeHandles from "@ckeditor/ckeditor5-image/src/imageresize/imageresizehandles";
import ImageStyle from "@ckeditor/ckeditor5-image/src/imagestyle";
import ImageToolbar from "@ckeditor/ckeditor5-image/src/imagetoolbar";
import ImageUpload from "@ckeditor/ckeditor5-image/src/imageupload";
import ImageTextAlternative from "@ckeditor/ckeditor5-image/src/imagetextalternative";

import Italic from "@ckeditor/ckeditor5-basic-styles/src/italic";
import Link from "@ckeditor/ckeditor5-link/src/link";
import LinkImage from "@ckeditor/ckeditor5-link/src/linkimage";

import SimpleUploadAdapter from "@ckeditor/ckeditor5-upload/src/adapters/simpleuploadadapter";
import Paragraph from "@ckeditor/ckeditor5-paragraph/src/paragraph";
import Underline from "@ckeditor/ckeditor5-basic-styles/src/underline";
import SourceEditing from "@ckeditor/ckeditor5-source-editing/src/sourceediting";

const props = defineProps(["modelValue", "placeholder", "disabled"]);
const emit = defineEmits(["update:modelValue"]);

const editor = ref(ClassicEditor);
// const editor = ref(BalloonEditor);
const editorConfig = ref({
  plugins: [
    Bold,
    Essentials,
    Font,

    Image,
    ImageBlock,
    ImageCaption,
    ImageResize,
    ImageResizeEditing,
    ImageResizeHandles,
    ImageStyle,
    ImageToolbar,
    ImageUpload,
    ImageTextAlternative,

    Italic,
    Link,
    LinkImage,

    SimpleUploadAdapter,
    Paragraph,
    Underline,

    // SourceEditing,
  ],
  toolbar: {
    shouldNotGroupWhenFull: true,
    items: [
      // "sourceEditing",
      "bold",
      "italic",
      "underline",
      "link",
      "|",
      "uploadImage",
    ],
    // items: [ "italic", "underline", "link", "|", "uploadImage"],
  },
  list: {
    properties: {
      // styles: {
      //   useAttribute: true,
      // },
      styles: true,
      // startIndex: true,
      // reversed: true,
    },
  },
  link: {
    decorators: {
      isExternal: {
        mode: "automatic",
        callback: (url) => true,
        attributes: {
          title: "External link",
          target: "_blank",
          rel: "noopener noreferrer",
        },
      },
    },
  },
  image: {
    // toolbar: ["toggleImageCaption", "imageTextAlternative"],
    resizeOptions: [
      {
        name: "resizeImage:original",
        value: null,
        label: "Original",
      },
      {
        name: "resizeImage:30",
        value: "30",
        label: "30%",
      },
      {
        name: "resizeImage:50",
        value: "50",
        label: "50%",
      },
      {
        name: "resizeImage:75",
        value: "75",
        label: "75%",
      },
    ],
    toolbar: [
      // "imageStyle:inline",
      // "imageStyle:block",
      "imageStyle:alignLeft",
      "imageStyle:block",
      "imageStyle:alignRight",

      "resizeImage",
      "|",
      "toggleImageCaption",
      "imageTextAlternative",
      "|",
      "linkImage",
    ],
  },
  simpleUpload: {
    // The URL that the images are uploaded to.
    uploadUrl: sessionStorage.getItem("imgUrl"),
    // uploadUrl: "http://api.example.com/CmsApi/api/Common/ImageUpload",

    // Enable the XMLHttpRequest.withCredentials property.
    withCredentials: true,

    // Headers sent along with the XMLHttpRequest to the upload server.
    headers: {
      // "X-CSRF-TOKEN": "CSRF-Token",
      Authorization: `Bearer ${JSON.parse(localStorage.getItem("token"))}`,
    },
  },
  placeholder: props.placeholder ? props.placeholder : null,
});

const inputUpdate = (content, b, c) => {

  emit("update:modelValue", content);
};
</script>

<template>
  <div class="ckEditBox liteImg">
    <ckeditor
      class="ck-content full border"
      :editor="editor"
      :config="editorConfig"
      :disabled="disabled"
      :model-value="modelValue"
      @input="inputUpdate"
    />
  </div>
</template>

<style lang="scss" src="@/assets/style/content-style.scss"></style>
<style lang="scss" src="@/assets/style/ckEditUse.scss"></style>
<style lang="scss" scoped></style>
