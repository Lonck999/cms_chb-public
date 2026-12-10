<script setup></script>

<template>
  <div v-for="item in file_box" :key="item.lang" class="col-lg-6">
    <div class="imgUpBox plural file">
      <span class="sTitle">
        {{ item.lang === "CN" ? "中文版" : "英文版" }}
      </span>

      <label class="imgUp">
        <div :class="{ error: errors[`file_${item.lang}`] }">
          <Field
            type="file"
            name="file_CN"
            @change="fileUpload($event, item.lang)"
            accept=".jpg,.jpeg,.png,.gif,.xlsx,.pdf,.docx,.ppt"
          />
          <p>
            <span>選取檔案上傳</span>
            <span>點擊瀏覽您的檔案</span>
          </p>
        </div>
        <b class="remind">
          檔案大小限制 {{ file_sizeLimit / 1024 / 1024 }}Mb，限
          {{ file_typeMsg }}
        </b>
      </label>
      <p class="errorMessage" v-show="errors[`file_${item.lang}`]">
        {{ errors[`file_${item.lang}`] }}
      </p>
      <div class="showFileBox" v-show="item.file.fileName">
        <ul>
          <li :class="item.file.fileType">
            <a href="javascript:;" class="name">
              <b>{{ item.file.fileName }}</b>
            </a>
            <a
              href="javascript:;"
              title="刪除"
              class="del"
              @click="fileDelete(item.lang)"
              ><SvgImg name="del"></SvgImg
            ></a>
          </li>
        </ul>
        <div class="btnBox">
          <router-link
            to=""
            title="刪除"
            @click="fileDelete(item.lang)"
            class="btn redLight"
          >
            <SvgImg name="del"></SvgImg>刪除
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
