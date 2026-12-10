<script setup>
import { ref } from "vue";

import { DocumentList, DocumentListProperties } from "@ckeditor/ckeditor5-list";
// import Bold from "@ckeditor/ckeditor5-basic-styles/src/bold";
import BalloonEditor from "@ckeditor/ckeditor5-editor-balloon/src/ballooneditor";

import Essentials from "@ckeditor/ckeditor5-essentials/src/essentials";
import Font from "@ckeditor/ckeditor5-font/src/font";
import Italic from "@ckeditor/ckeditor5-basic-styles/src/italic";
import Underline from "@ckeditor/ckeditor5-basic-styles/src/underline";
import Link from "@ckeditor/ckeditor5-link/src/link";
import Paragraph from "@ckeditor/ckeditor5-paragraph/src/paragraph";

const props = defineProps(["modelValue", "placeholder", "disabled"]);
const emit = defineEmits(["update:modelValue"]);

const editor = ref(BalloonEditor);
const editorConfig = ref({
  plugins: [
    // Bold,
    Essentials,
    Font,
    Italic,
    // Link,
    DocumentList,
    DocumentListProperties,
    Paragraph,
    Underline,
  ],
  toolbar: {
    shouldNotGroupWhenFull: true,
    items: [
      // "bold",
      "italic",
      "underline",
      // "link",
      "|",
      "bulletedList",
      "numberedList",
    ],
  },
  // link: {
  //   decorators: {
  //     isExternal: {
  //       mode: "automatic",
  //       callback: (url) => true,
  //       attributes: {
  //         title: "External link",
  //         target: "_blank",
  //         rel: "noopener noreferrer",
  //       },
  //     },
  //   },
  // },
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
  placeholder: props.placeholder ? props.placeholder : null,
});

const inputUpdate = (content, b, c) => {
  emit("update:modelValue", content);
};
</script>

<template>
  <div class="ckEditBox lite">
    <ckeditor
      class="ck-content lite"
      :editor="editor"
      :config="editorConfig"
      :disabled="disabled"
      :model-value="modelValue"
      @input="inputUpdate"
    />
  </div>
</template>

<!-- <style lang="scss" src="@/assets/style/content-style.scss"></style>
<style lang="scss" src="@/assets/style/ckEditUse.scss"></style> -->
<style lang="scss" scoped>
</style>
