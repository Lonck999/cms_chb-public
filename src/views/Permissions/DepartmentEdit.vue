<script setup>
import { ref, onMounted, computed, onUnmounted } from "vue";
import { storeToRefs } from "pinia";
import { useRouter, onBeforeRouteLeave, useRoute } from "vue-router";

import { useMemberData } from "@/stores/Member";
import { useCommonData } from "@/stores/Common";
import { useGeneralStore } from "@/stores/General.js";
import { useDepartmentData } from "@/stores/Department";

import { Form, Field } from "vee-validate";
import * as yup from "yup";

import SvgImg from "@/components/Svg.vue";
import LightBox from "@/components/LightBox.vue";
import ErrorCard from "@/components/ErrorCard.vue";

const router = useRouter();
const route = useRoute();

const store_general = useGeneralStore();
const { leaveSettingPage, onInvalidSubmit } = store_general;

const store_common = useCommonData();
const { dropdown_permission } = storeToRefs(store_common);
const { getDropdownPermission } = store_common;

const store_department = useDepartmentData();
const { param_get, data_get, param_put } = storeToRefs(store_department);
const { getDepartment, intParamGet, putDepartment } = store_department;

const currentBackStageId = Number(route.params.id);

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");

  param_get.value.DepartmentId = currentBackStageId;
  await Promise.all([getDropdownPermission(), getDepartment()]);
  dataTrans();

  document.querySelector("body").classList.remove("play", "load");
});

function dataTrans() {
  if (!data_get.value?.info) return;

  Object.keys(param_put.value).forEach((item) => {
    param_put.value[item] = data_get.value.info[item];
  });
}

onUnmounted(async () => {
  intParamGet();
  data_get.value = { status: true };
});

onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "Department");
});

// -------
const schema = yup.object({
  departmentName: yup.string().required("請輸入單位名稱"),
  departmentCodeName: yup.string().required("請輸入單位代號"),
});

// 送出
const formSubmit = async () => {
  document.querySelector("body").classList.add("play", "save");


  const { data } = await putDepartment();

  if (!data.status) {
    put_errorMessage.value = data.errorMessage;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "save");
    return;
  }

  router.push({ name: "DepartmentList" });
  document.querySelector("body").classList.remove("play", "save");
};

// lightbox -------
const showLightBox = ref(false);
const put_errorMessage = ref("");
</script>

<template>
  <LightBox name="warnLightBox" :lightShow="showLightBox">
    <template #sayTitle>{{ put_errorMessage }}</template>

    <template #btnBox>
      <div class="btnBox">
        <button
          title="關閉"
          class="btn grayLight"
          @click="showLightBox = false"
        >
          <SvgImg name="del"></SvgImg>關閉
        </button>
      </div>
    </template>
  </LightBox>

  <div v-if="data_get.status" class="Card">
    <Form
      class="editBox"
      id="DepartmentAdd"
      name="DepartmentAdd"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <div class="col-lg-6">
          <label class="textType" :class="{ errorType: errors.departmentName }">
            <span class="sTitle">單位名稱*</span>
            <Field
              type="text"
              placeholder="必填"
              name="departmentName"
              v-model="param_put.departmentName"
            />
          </label>
          <p class="errorMessage" v-if="errors.departmentName">
            {{ errors.departmentName }}
          </p>
        </div>

        <div class="col-lg-6">
          <label
            class="textType"
            :class="{ errorType: errors.departmentCodeName }"
          >
            <span class="sTitle">單位代號*</span>
            <Field
              type="text"
              placeholder="必填"
              name="departmentCodeName"
              v-model="param_put.departmentCodeName"
            />
          </label>
          <p class="errorMessage" v-if="errors.departmentCodeName">
            {{ errors.departmentCodeName }}
          </p>
        </div>

        <div class="col-lg-6">
          <div class="selectBox">
            <span class="sTitle">所屬群組</span>
            <label>
              <select v-model="param_put.permissionId">
                <option :value="0" selected>請選擇</option>
                <option
                  v-for="(item, i) in dropdown_permission.infos"
                  :value="item.value"
                >
                  {{ item.text }}
                </option>
              </select>
              <b><SvgImg name="rightArrow"></SvgImg></b>
            </label>
          </div>
        </div>

        <div class="col-lg-12">
          <label class="textType">
            <span class="sTitle">備註</span>
            <textarea
              name="remark"
              placeholder="請輸入備註"
              v-model="param_put.remark"
            ></textarea>
          </label>
        </div>
      </div>
    </Form>

    <div class="btnBox editBtn">
      <button
        type="submit"
        title="儲存"
        class="btn green save"
        form="DepartmentAdd"
      >
        <SvgImg name="upload"></SvgImg>儲存
      </button>
      <router-link
        :to="{ name: 'DepartmentList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>

  <ErrorCard v-else :data="data_get" />
</template>

<style lang="scss" src="@/assets/style/edit.scss"></style>
