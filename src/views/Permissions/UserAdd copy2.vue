<script setup>
import { ref, onMounted, computed, onUnmounted } from "vue";
import { useRouter } from "vue-router";

import { useMemberData } from "@/stores/Member";
import { useCommonData } from "@/stores/Common";

import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

import SvgImg from "@/components/Svg.vue";

const store = useMemberData();
const router = useRouter();
const common = useCommonData();

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  await common.actionCommonPermission();
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  const whiteList = ["UserList", "UserAdd", "UserEdit"];
  if (whiteList.indexOf(router.options.history.state.current.split("/")[1]) < 0)
    sessionStorage.removeItem("storeData");
  sessionStorage.removeItem("isReload");
  store.$reset();
  common.$reset();
});

// 送出
const send = async () => {
  document.querySelector("body").classList.add("play", "add");
  await store.actionPostMemberIndex();
  document.querySelector("body").classList.remove("play", "add");
  router.push("/UserList");
};

const onSubmit = () => {
  send();
};

// 基本驗證
const schema = yup.object({
  memberName: yup.string().required("請輸入姓名"),
  memberAccount: yup.string().required("請輸入帳號"),
  memberPin: yup.string().required("請輸入密碼"),
  memberEmail: yup
    .string()
    .required("請輸入Email")
    .email("電子信箱需要符合格式"),
});
const onInvalidSubmit = ({ values, errors, results }) => {
  const target = document.querySelector(".errorType");
  if (target) {
    const height = target.offsetTop - 98;
    window.scroll({
      top: height,
      behavior: "smooth",
    });
  }
};
</script>

<template>
  <div class="Card">
    <Form
      class="editBox"
      id="MemberForm"
      name="MemberForm"
      @submit="onSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <div class="col-lg-6">
          <label class="textType" :class="{ errorType: errors.memberName }">
            <span class="sTitle">姓名*</span>
            <Field
              type="text"
              placeholder="必填"
              name="memberName"
              v-model="store.paramPost.memberName"
            />
          </label>
          <p class="errorMessage" v-if="errors.memberAccount">
            {{ errors.memberName }}
          </p>
        </div>
        <div class="col-lg-6">
          <div class="selectBox">
            <span class="sTitle">所屬群組</span>
            <label>
              <select v-model="store.paramPost.permissionId">
                <option value="null" selected>請選擇，也可稍後再設定</option>
                <option
                  :value="item.value"
                  v-for="(item, i) in common.dropdown_permission.infos"
                >
                  {{ item.text }}
                </option>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div>
        <div class="col-lg-6">
          <label class="textType" :class="{ errorType: errors.memberAccount }">
            <span class="sTitle">帳號*</span>
            <Field
              type="text"
              placeholder="必填"
              name="memberAccount"
              v-model="store.paramPost.memberAccount"
            />
          </label>
          <p class="errorMessage" v-if="errors.memberAccount">
            {{ errors.memberAccount }}
          </p>
        </div>
        <div class="col-lg-6">
          <label class="textType" :class="{ errorType: errors.memberPin }">
            <span class="sTitle">密碼*</span>
            <Field
              type="text"
              placeholder="必填"
              name="memberPin"
              v-model="store.paramPost.memberPin"
            />
          </label>
          <p class="errorMessage" v-if="errors.memberAccount">
            {{ errors.memberPin }}
          </p>
        </div>
        <div class="col-lg-6">
          <label class="textType">
            <span class="sTitle">電話</span>
            <input type="text" v-model="store.paramPost.memberPhone" />
          </label>
        </div>
        <div class="col-lg-6">
          <label class="textType" :class="{ errorType: errors.memberEmail }">
            <span class="sTitle">Email*</span>
            <Field
              type="email"
              placeholder="必填"
              name="memberEmail"
              v-model="store.paramPost.memberEmail"
            />
            <b class="remind"
              >此Email為日後忘記密碼所使用的聯絡信箱，請務必填寫正確</b
            >
          </label>
          <p class="errorMessage" v-if="errors.memberEmail">
            {{ errors.memberEmail }}
          </p>
        </div>
        <div class="col-lg-6">
          <label class="textType">
            <span class="sTitle">職位</span>
            <input type="text" v-model="store.paramPost.memberJobTitle" />
          </label>
        </div>
        <div class="col-lg-6">
          <label for="">
            <span class="sTitle">審核權限</span>
          </label>
          <div class="editRCBox">
            <label class="radio">
              <input
                type="radio"
                value="true"
                v-model="store.paramPost.isReviewer"
              />
              <b>開啟</b>
            </label>
            <label class="radio">
              <input
                type="radio"
                value="false"
                v-model="store.paramPost.isReviewer"
              />
              <b>關閉</b>
            </label>
          </div>
        </div>
        <div class="col-lg-12">
          <label class="textType">
            <span class="sTitle">備註</span>
            <textarea
              placeholder="請輸入備註"
              v-model="store.paramPost.remark"
            ></textarea>
          </label>
        </div>
      </div>
    </Form>
    <div class="btnBox editBtn">
      <button
        type="submit"
        title="新增"
        class="btn green save"
        form="MemberForm"
      >
        <SvgImg name="upload"></SvgImg>新增
      </button>
      <router-link
        :to="{ name: 'UserList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" src="@/assets/style/edit.scss"></style>
