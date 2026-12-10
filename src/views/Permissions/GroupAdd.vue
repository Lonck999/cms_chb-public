<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import { storeToRefs } from "pinia";

import { usePermissionData } from "@/stores/Permission";
import { useGeneralStore } from "@/stores/General.js";
import { useCommonData } from "@/stores/Common";
import { useMenuData } from "@/stores/Menu";

import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";
import LightBox from "@/components/LightBox.vue";
import SvgImg from "@/components/Svg.vue";

import { Form, Field } from "vee-validate";
import * as yup from "yup";

const router = useRouter();

const store_common = useCommonData();
const { dropdown_department, dropdown_permissionName } =
  storeToRefs(store_common);
const { getDropdownPermissionName, getDropdownDepartment } = store_common;

const store_general = useGeneralStore();
const { leaveSettingPage, onInvalidSubmit } = store_general;

const store_permission = usePermissionData();
const { param_post } = storeToRefs(store_permission);
const { postPermission, intParamPost } = store_permission;

const store_menu = useMenuData();
const { data_getAllMenu, data_getAllUnit } = storeToRefs(store_menu);
const { getAllMenu, getAllUnit } = store_menu;

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");

  await Promise.all([
    getDropdownPermissionName(),
    getDropdownDepartment(),
    getAllMenu(),
    getAllUnit(),
  ]);

  data_departmentList.value = dropdown_department.value.filter(
    (item) => !item.permissionId
  );

  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  intParamPost();
});

// 搜尋條件紀錄 -------
onBeforeRouteLeave((to) => {
  leaveSettingPage(to, "Group");
});

// 雖然 Unit 獨立出來，但"網站內容管理"還存在 menu 裡面
const webContent_isRead = ref(false);

// 權限群組控制
const unit_checked = () => {
  if (webContent_isRead.value) {
    // data_getAllUnit.value.infos.forEach((item) => (item.isRead = true));

    subAllTrue(data_getAllUnit.value.infos);
  } else {
    subAllFalse(data_getAllUnit.value.infos);
  }
};

function subAllFalse(papaArray) {
  if (!papaArray?.length) return;

  papaArray.forEach((child) => {
    child.isRead = false;

    subAllFalse(child.subMenus);
  });
}

function subAllTrue(papaArray) {
  if (!papaArray?.length) return;

  papaArray.forEach((child) => {
    child.isRead = true;

    subAllTrue(child.subMenus);
  });
}

const lv1_checked = (lv1) => {
  if (lv1.isRead) {
    webContent_isRead.value = true;
    subAllTrue(lv1.subMenus);

    return;
  }

  if (!checkAllFalse(data_getAllUnit.value.infos)) {
    webContent_isRead.value = false;
  }

  subAllFalse(lv1.subMenus);
};

const lv2_checked = (lv2, lv1) => {
  if (lv2.isRead) {
    lv1.isRead = true;
    webContent_isRead.value = true;
    subAllTrue(lv2.subMenus);
    return;
  }

  if (!checkAllFalse(lv1.subMenus)) {
    lv1.isRead = false;
    lv1_checked(lv1);
  }

  subAllFalse(lv2.subMenus);
};

const lv3_checked = (lv3, lv2, lv1) => {
  if (lv3.isRead) {
    lv2.isRead = true;
    lv1.isRead = true;
    webContent_isRead.value = true;
    return;
  }

  if (!checkAllFalse(lv2.subMenus)) {
    lv2.isRead = false;
    lv2_checked(lv2, lv1);
  }
};

function checkAllFalse(subMenus) {
  let hasTrue = false;

  for (let i = 0; i < subMenus.length; i++) {
    const target = subMenus[i];

    if (target.isRead) {
      hasTrue = true;
      break;
    }
  }

  return hasTrue;
}

// menu check -------
const menu_papa_checked = (lv1) => {
  lv1.subMenus.forEach((item) => (item.isRead = lv1.isRead));
};

const menu_child_checked = (lv2, lv1) => {
  if (lv2.isRead) return (lv1.isRead = true);
  if (!checkAllFalse(lv1.subMenus)) lv1.isRead = false;
};

// const switchP = (e) => {
//   if (e.isRead != true) {
//     e.isCreate = false;
//     e.isUpdate = false;
//     e.isDelete = false;
//     e.subMenus.find((item) => {
//       item.isCreate = false;
//       item.isUpdate = false;
//       item.isDelete = false;
//       item.isRead = false;
//     });
//   }
// };

// const switchC = (e) => {
//   e.isRead = true;
// };

// const switchSP = (e) => {
//   if (e.isRead != true) {
//     e.isCreate = false;
//     e.isUpdate = false;
//     e.isDelete = false;
//   }
// };

// const switchSC = (e, i) => {
//   e.isRead = true;
//   i.isRead = true;
// };

// 名單
const nowMember = ref([]);

const delDepartment = (department) => {
  const index = nowMember.value.findIndex(
    (item) => item.departmentId === department.departmentId
  );
  nowMember.value.splice(index, 1);

  data_departmentList.value.push(department);
  data_departmentList.value.sort((a, b) => a.departmentId - b.departmentId);
};

// const add = (i) => {
//   nowMember.value.push(common.dropdown_memberList.infos[i]);
//   common.dropdown_memberList.infos.splice(i, 1);
//   const memberId = nowMember.value.map((item) => {
//     return item.memberId;
//   });
//   store.paramPost.memberIds = memberId;
// };
// const del = (i) => {
//   common.dropdown_memberList.infos.push(nowMember.value[i]);
//   common.dropdown_memberList.infos.sort((a, b) => {
//     return a.sort - b.sort;
//   });
//   nowMember.value.splice(i, 1);
//   const memberId = nowMember.value.map((item) => {
//     return item.memberId;
//   });
//   store.paramPost.memberIds = memberId;
// };

const searchText = ref("");

// 驗證群組名稱重複
// const verifyResult = ref(false);
// const verify = () => {
//   const verifyName = common.dropdown_permissionName.infos.find((item) => {
//     return item === store.paramPost.permissionName;
//   });

//   if (verifyName) {
//     verifyResult.value = true;
//   } else {
//     verifyResult.value = false;
//   }
// };

// 基本驗證
const schema = yup.object({
  pName: yup
    .string()
    .test("name_check", "群組名稱不可重複", (value) => {
      return !dropdown_permissionName.value?.infos?.includes(
        param_post.value.permissionName
      );
    })
    .required("請輸入群組名稱"),
});

// 送出
const formSubmit = async () => {
  document.querySelector("body").classList.add("play", "add");

  const unit_webContent = data_getAllMenu.value.infos.find(
    (item) => item.menuId =REDACTED;
  unit_webContent.isRead = webContent_isRead.value;

  param_post.value.menuPermissions = data_getAllMenu.value.infos;
  param_post.value.unitContentPermissions = data_getAllUnit.value.infos;
  nowMember.value.forEach((item) =>
    param_post.value.departmentIds.push(item.departmentId)
  );

  const res = await postPermission();

  if (!res.data.status) {
    post_res.value = res.data;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("play", "add");
    return;
  }

  router.push({ name: "GroupList" });
  document.querySelector("body").classList.remove("play", "add");
};

// error lightbox -------
const showLightBox = ref(false);
const post_res = ref({});

// lightbox -------
const showMemberList = ref(false);
const data_departmentList = ref([]);
const temNowMember = ref([]);
const temMemberList = ref([]);

const showAddMemberLightbox = () => {
  temMemberList.value = JSON.parse(JSON.stringify(data_departmentList.value));

  showMemberList.value = true;
};

const temAdd = (index) => {
  const target = temMemberList.value[index];

  temNowMember.value.push(target);
  temMemberList.value.splice(index, 1);
};

const temDel = (index) => {
  const target = temNowMember.value[index];
  temMemberList.value.push(target);
  temMemberList.value.sort((a, b) => a.departmentId - b.departmentId);
  temNowMember.value.splice(index, 1);
};

const addMemberConfirm = () => {
  if (temNowMember.value.length) {
    nowMember.value = nowMember.value.concat(temNowMember.value);
  }

  data_departmentList.value = JSON.parse(JSON.stringify(temMemberList.value));

  closeMemberLightBox();
};

const closeMemberLightBox = () => {
  temNowMember.value = [];
  temMemberList.value = [];

  showMemberList.value = false;
};
</script>

<template>
  <LightBox name="warnLightBox" :lightShow="showLightBox">
    <template #sayTitle>{{ post_res.errorMessage }}</template>
    <!-- <template #sayTitle>{{ post_res.remark }}</template>
    <template #ssyText>{{ post_res.errorMessage }}</template> -->

    <template #btnBox>
      <div class="btnBox">
        <router-link
          to=""
          title="關閉"
          class="btn grayLight"
          @click="showLightBox = false"
        >
          <SvgImg name="del"></SvgImg>關閉
        </router-link>
      </div>
    </template>
  </LightBox>

  <LightBoxPure class="group-mainBox" :lightShow="showMemberList">
    <!-- <LightBoxPure class="group-mainBox" :lightShow="true"> -->
    <template #title>單位列表</template>

    <label class="textType userInput mb-1rem">
      <input
        type="text"
        placeholder="請輸入名稱或帳號搜尋"
        v-model="searchText"
      />
    </label>

    <div class="userWrapper mb-1rem">
      <ul class="userBox in" v-show="temNowMember?.length">
        <template
          v-for="(item, index) in temNowMember"
          :key="item.departmentId"
        >
          <li>
            <div>
              <!-- <pre>{{ item }}</pre> -->
              <!-- <p class="now" v-if="item.permissionName != ''">
                {{ item.permissionName }}
              </p> -->
              <p>{{ item.departmentName }}</p>
              <!-- <p>{{ item.memberAccount }}</p> -->
            </div>

            <a href="javascript:;" title="移除" @click="temDel(index)">
              <SvgImg name="del"></SvgImg>
            </a>
          </li>
        </template>
      </ul>

      <ul class="userBox">
        <template
          v-for="(item, index) in temMemberList"
          :key="item.departmentId"
        >
          <li
            v-if="
              item.departmentName.includes(searchText) && !item.permissionId
            "
          >
            <a href="javascript:;" title="新增" @click="temAdd(index)">
              <SvgImg name="add"></SvgImg>
            </a>

            <div>
              <p>{{ item.departmentName }}</p>
            </div>
          </li>
        </template>
      </ul>

      <p
        v-show="!temMemberList?.length && !temNowMember?.length"
        class="selectNull"
      >
        現有單位皆有所屬權限群組
      </p>
    </div>

    <template #btnBox>
      <button title="新增單位" class="btn green" @click="addMemberConfirm()">
        <SvgImg name="check"></SvgImg>新增單位
      </button>
      <button title="取消" class="btn grayLight" @click="closeMemberLightBox()">
        <SvgImg name="del"></SvgImg>取消
      </button>
    </template>
  </LightBoxPure>

  <div class="Card">
    <Form
      class="editBox"
      id="PermissionForm"
      name="PermissionForm"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <div class="col-lg-6">
          <label class="textType mb-1rem" :class="{ errorType: errors.pName }">
            <span class="sTitle">群組名稱*</span>
            <Field
              type="text"
              name="pName"
              placeholder="必填"
              v-model="param_post.permissionName"
            />
            <!-- @change="verify()" -->
            <p class="errorMessage" v-if="errors.pName">
              {{ errors.pName }}
            </p>
            <!-- <p class="errorMessage" v-if="verifyResult">群組名稱不可重複</p> -->
          </label>

          <label class="textType">
            <span class="sTitle">備註</span>
            <textarea v-model="param_post.remark"></textarea>
          </label>
        </div>
        <div class="col-lg-6">
          <span class="sTitle">群組單位</span>

          <ul class="userBox in wrapper mb-0d75rem">
            <li v-show="!nowMember.length" class="selectNull jcfs">
              請新增單位
            </li>

            <template v-for="item in nowMember" :key="item.departmentId">
              <li>
                <div>
                  <!-- <p class="now" v-if="item.permissionName != ''">
                    {{ item.permissionName }}
                  </p> -->
                  <p>{{ item.departmentName }}</p>
                  <!-- <p>{{ item.memberAccount }}</p> -->
                </div>
                <a
                  href="javascript:;"
                  title="移除"
                  @click="delDepartment(item)"
                >
                  <SvgImg name="del"></SvgImg>
                </a>
              </li>
            </template>
          </ul>

          <div class="btnBox">
            <button
              title="新增"
              class="btn green save"
              @click.prevent="showAddMemberLightbox()"
            >
              <SvgImg name="add"></SvgImg>新增單位
            </button>
          </div>
        </div>

        <div class="col-lg-6 mob_mb_int">
          <span class="sTitle">權限</span>
          <ul class="permissionsBox">
            <template v-for="lv1 in data_getAllMenu.infos" :key="lv1.menuId">
              <li v-if="lv1.menuName_CN !== '網站內容管理'">
                <div class="RCBox">
                  <div class="box">
                    <label>
                      <input
                        type="checkbox"
                        name="type"
                        v-model="lv1.isRead"
                        @change="menu_papa_checked(lv1)"
                      />
                      <b />
                      {{ lv1.menuName_CN }}
                    </label>
                  </div>
                </div>

                <div class="second" v-if="!!lv1.subMenus.length">
                  <div class="RCBox" v-for="lv2 in lv1.subMenus">
                    <div class="box">
                      <label>
                        <input
                          type="checkbox"
                          name="type"
                          v-model="lv2.isRead"
                          @change="menu_child_checked(lv2, lv1)"
                        />
                        <b />
                        {{ lv2.menuName_CN }}
                      </label>
                    </div>
                  </div>
                </div>
              </li>
            </template>
          </ul>
        </div>

        <div class="col-lg-6 mob_pt_int permissionsBox">
          <div class="lv1Box RCBox">
            <div class="box">
              <label>
                <input
                  type="checkbox"
                  name="type"
                  v-model="webContent_isRead"
                  @change="unit_checked()"
                />
                <b />
                網站內容管理
              </label>
            </div>
          </div>

          <ul class="second scroll">
            <li class="RCBox" v-for="lv1 in data_getAllUnit.infos">
              <div class="box">
                <label>
                  <input
                    type="checkbox"
                    name="type"
                    v-model="lv1.isRead"
                    @change="lv1_checked(lv1)"
                  />
                  <b />
                  {{ lv1.unitName_CN }}
                </label>
              </div>

              <ul v-if="!!lv1.subMenus.length" class="nextStage">
                <li class="RCBox" v-for="lv2 in lv1.subMenus">
                  <div class="box">
                    <label>
                      <input
                        type="checkbox"
                        name="type"
                        v-model="lv2.isRead"
                        @change="lv2_checked(lv2, lv1)"
                      />
                      <b />
                      {{ lv2.unitName_CN }}
                    </label>

                    <div
                      v-show="lv2.subMenus.length"
                      class="toggle"
                      :class="{ open: lv2.isShow }"
                      @click="lv2.isShow = !lv2.isShow"
                    />
                  </div>

                  <div class="nextBox" :class="{ open: lv2.isShow }">
                    <ul v-if="!!lv2.subMenus.length" class="nextStage">
                      <li class="RCBox" v-for="lv3 in lv2.subMenus">
                        <div class="box">
                          <label>
                            <input
                              type="checkbox"
                              name="type"
                              v-model="lv3.isRead"
                              @change="lv3_checked(lv3, lv2, lv1)"
                            />
                            <b />
                            {{ lv3.unitName_CN }}
                          </label>
                        </div>
                      </li>
                    </ul>
                  </div>
                </li>
              </ul>
            </li>
          </ul>
        </div>

        <!-- <div class="col-lg-6 mob_pt_int permissionsBox">
          <ul class="permissionsBox">
            <li>
              <div class="RCBox">
                <div class="box">
                  <label>
                    <input
                      type="checkbox"
                      name="type"
                      v-model="store.param_struct.isRead"
                      @change="switchP(store.param_struct)"
                    />
                    <b /> {{ store.param_struct.menuName }}
                  </label>
                </div>
              </div>
            </li>
            <li>
              <div class="second">
                <div class="RCBox" v-for="item in data_getAllUnit.infos">
                  <div class="box">
                    <label>
                      <input
                        type="checkbox"
                        name="type"
                        v-model="item.isRead"
                        @change="switchSP(item, item)"
                      />
                      <b />
                      {{ item.unitName_CN }}
                    </label>
                  </div>

                  <div v-if="!!item.subMenus.length" class="nextStage">
                    <div class="RCBox" v-for="itemSecond in item.subMenus">
                      <div class="box">
                        <label
                          ><input
                            type="checkbox"
                            name="type"
                            v-model="itemSecond.isRead"
                            @change="switchSP(itemSecond, item)"
                          /><b></b>
                          {{ itemSecond.unitName_CN }}
                        </label>

                        <div
                          v-show="itemSecond.subMenus.length"
                          class="toggle"
                          :class="{ open: itemSecond.isShow }"
                          @click="itemSecond.isShow = !itemSecond.isShow"
                        />
                      </div>

                      <div class="nextBox" :class="{ open: itemSecond.isShow }">
                        <div
                          class="nextStage"
                          v-if="!!itemSecond.subMenus.length"
                        >
                          <div
                            class="RCBox"
                            v-for="itemThird in itemSecond.subMenus"
                          >
                            <div class="box">
                              <label>
                                <input
                                  type="checkbox"
                                  name="type"
                                  v-model="itemThird.isRead"
                                  @change="switchSP(itemThird, item)"
                                />
                                <b />
                                {{ itemThird.unitName_CN }}
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div> -->
      </div>
    </Form>

    <div class="btnBox editBtn">
      <button
        :to="{ name: 'GroupList' }"
        type="submit"
        title="新增"
        class="btn green save"
        form="PermissionForm"
      >
        <SvgImg name="upload"></SvgImg>新增
      </button>
      <router-link
        :to="{ name: 'GroupList' }"
        title="返回列表"
        class="btn grayLight"
      >
        <SvgImg name="back"></SvgImg>返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" src="@/assets/style/edit.scss"></style>
<style lang="scss" src="@/assets/style/group.scss"></style>
<style lang="scss" scoped>
.pt_20 {
  padding-top: 32px !important;
}
</style>
