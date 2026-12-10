<script setup>
import { ref } from "vue";

// ----- ckeditor
// import AutoLink from "@ckeditor/ckeditor5-link/src/AutoLink";
// import Base64UploadAdapter from "@ckeditor/ckeditor5-upload/src/adapters/base64uploadadapter";
// import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
// The editor creator to use.
import { DocumentList, DocumentListProperties } from "@ckeditor/ckeditor5-list";
import Alignment from "@ckeditor/ckeditor5-alignment/src/alignment";
import Autoformat from "@ckeditor/ckeditor5-autoformat/src/autoformat";
import BlockQuote from "@ckeditor/ckeditor5-block-quote/src/blockquote";
import Bold from "@ckeditor/ckeditor5-basic-styles/src/bold";
import ClassicEditor from "@ckeditor/ckeditor5-editor-classic/src/classiceditor";
import Essentials from "@ckeditor/ckeditor5-essentials/src/essentials";
import Font from "@ckeditor/ckeditor5-font/src/font";
import GeneralHtmlSupport from "@ckeditor/ckeditor5-html-support/src/generalhtmlsupport";
import Heading from "@ckeditor/ckeditor5-heading/src/heading";

import Image from "@ckeditor/ckeditor5-image/src/image";
import ImageCaption from "@ckeditor/ckeditor5-image/src/imagecaption";
import ImageResize from "@ckeditor/ckeditor5-image/src/imageresize";
import ImageResizeEditing from "@ckeditor/ckeditor5-image/src/imageresize/imageresizeediting";
import ImageResizeHandles from "@ckeditor/ckeditor5-image/src/imageresize/imageresizehandles";
import ImageStyle from "@ckeditor/ckeditor5-image/src/imagestyle";
import ImageToolbar from "@ckeditor/ckeditor5-image/src/imagetoolbar";
import ImageUpload from "@ckeditor/ckeditor5-image/src/imageupload";
import ImageBlock from "@ckeditor/ckeditor5-image/src/imageblock";
import ImageTextAlternative from "@ckeditor/ckeditor5-image/src/imagetextalternative";

import Indent from "@ckeditor/ckeditor5-indent/src/indent";
import IndentBlock from "@ckeditor/ckeditor5-indent/src/indentblock";
import Italic from "@ckeditor/ckeditor5-basic-styles/src/italic";
import Underline from "@ckeditor/ckeditor5-basic-styles/src/underline";
import Link from "@ckeditor/ckeditor5-link/src/link";
import LinkImage from "@ckeditor/ckeditor5-link/src/linkimage";

import MediaEmbed from "@ckeditor/ckeditor5-media-embed/src/mediaembed";
import Paragraph from "@ckeditor/ckeditor5-paragraph/src/paragraph";
import SimpleUploadAdapter from "@ckeditor/ckeditor5-upload/src/adapters/simpleuploadadapter";
import SourceEditing from "@ckeditor/ckeditor5-source-editing/src/sourceediting";

import Table from "@ckeditor/ckeditor5-table/src/table";
import TableCellProperties from "@ckeditor/ckeditor5-table/src/tablecellproperties";
import TableProperties from "@ckeditor/ckeditor5-table/src/tableproperties";
import TableToolbar from "@ckeditor/ckeditor5-table/src/tabletoolbar";

defineProps(["modelValue", "disabled"]);
const emit = defineEmits(["update:modelValue"]);

const editor = ref(ClassicEditor);
const editorConfig = ref({
  plugins: [
    Alignment,
    Autoformat,
    BlockQuote,
    Bold,
    Essentials,
    Font,
    GeneralHtmlSupport,
    Heading,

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

    Indent,
    IndentBlock,
    Italic,

    Link,
    LinkImage,

    DocumentList,
    DocumentListProperties,

    MediaEmbed,
    Paragraph,
    SimpleUploadAdapter,
    SourceEditing,

    Table,
    TableCellProperties,
    // TableProperties,
    TableToolbar,

    Underline,
  ],
  toolbar: {
    shouldNotGroupWhenFull: true,
    items: [
      "sourceEditing",
      "insertTable",
      "heading",
      "|",
      "fontColor",
      "fontBackgroundColor",
      "bold",
      "italic",
      "underline",
      "link",
      "alignment",
      "|",
      "bulletedList",
      "numberedList",
      "outdent",
      "indent",
      "|",
      "blockQuote",
      "uploadImage",
      "mediaEmbed",
      "|",
      "undo",
      "redo",
    ],
  },
  mediaEmbed: {
    previewsInData: true,
  },
  fontColor: {
    colors: [
      {
        color: "hsl(0, 0%, 0%)",
        label: "Black",
      },
      {
        color: "hsl(0, 0%, 30%)",
        label: "Dim grey",
      },
      {
        color: "hsl(0, 0%, 60%)",
        label: "Grey",
      },
      {
        color: "hsl(0, 0%, 90%)",
        label: "Light grey",
      },
      {
        color: "hsl(0, 0%, 100%)",
        label: "White",
        hasBorder: true,
      },
      {
        color: "hsl(0, 75%, 60%)",
        label: "Red",
      },
      {
        color: "hsl(30, 75%, 60%)",
        label: "Orange",
      },
      {
        color: "hsl(60, 75%, 60%)",
        label: "Yellow",
      },
      {
        color: "hsl(90, 75%, 60%)",
        label: "Light green",
      },
      {
        color: "hsl(120, 75%, 60%)",
        label: "Green",
      },
      {
        color: "hsl(150, 75%, 60%)",
        label: "Aquamarine",
      },
      {
        color: "hsl(180, 75%, 60%)",
        label: "Turquoise",
      },
      {
        color: "hsl(210, 75%, 60%)",
        label: "Light blue",
      },
      {
        color: "hsl(240, 75%, 60%)",
        label: "Blue",
      },
      {
        color: "hsl(270, 75%, 60%)",
        label: "Purple",
      },
      {
        color: "hsl(243, 41%, 38%)",
        label: "main",
      },
    ],
    columns: 3,
  },
  heading: {
    options: [
      { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
      {
        model: "heading1",
        view: "h2",
        title: "Heading 1",
        class: "ck-heading_heading1",
      },
      {
        model: "heading2",
        view: "h3",
        title: "Heading 2",
        class: "ck-heading_heading2",
      },
      {
        model: "heading3",
        view: "h4",
        title: "Heading 3",
        class: "ck-heading_heading3",
      },
    ],
  },
  htmlSupport: {
    allow: [
      /* HTML features to allow */
      "style",
      {
        attributes: true,
        classes: true,
        styles: true,
      },
      { name: 'th', attributes: { scope: true } }
    ],
    disallow: [
      /* HTML features to disallow */
    ],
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
  link: {
    decorators: {
      // isExternal: {
      //   mode: "automatic",
      //   callback: (url) => true,
      //   attributes: {
      //     title: "External link",
      //     target: "_blank",
      //     rel: "noopener noreferrer",
      //   },
      // },
      // toggleDownloadable: {
      //   mode: "manual",
      //   label: "Downloadable",
      //   attributes: {
      //     download: "file",
      //   },
      // },
      isExternal: {
        mode: "manual",
        label: "External link",
        attributes: {
          title: "External link",
          target: "_blank",
          rel: "noopener noreferrer",
        },
      },
    },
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
  table: {
    defaultHeading: { rows: 3, columns: 3 },
    contentToolbar: [
      "tableColumn",
      "tableRow",
      "mergeTableCells",
      // "tableProperties",
      "tableCellProperties",
    ],
    tableProperties: {},
    tableCellProperties: {},
  },
});

function addScopeToTables(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('thead th').forEach(th => th.setAttribute('scope', 'col'))
  doc.querySelectorAll('tbody th').forEach(th => th.setAttribute('scope', 'row'))
  return doc.body.innerHTML
}

const inputUpdate = (content, b, c) => {
  // emit("update:modelValue", content);
  const withScope = addScopeToTables(content)
  emit('update:modelValue', withScope)
};
</script>

<template>
  <div class="ckEditBox">
    <ckeditor
      class="ck-content full border"
      :editor="editor"
      :config="editorConfig"
      :model-value="modelValue"
      :disabled="disabled"
      @input="inputUpdate"
    ></ckeditor>
  </div>
</template>

<style lang="scss" src="@/assets/style/content-style.scss"></style>
<!-- <style lang="scss" src="@/assets/style/ckEditUse.scss"></style> -->
