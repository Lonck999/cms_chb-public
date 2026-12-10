<script setup>
import { resetSessionStorage } from "@/assets/Javascript/index.js";
import SvgImg from "@/components/Svg.vue";
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";

import { usePermissionData } from "@/stores/Permission";
import { useCommonData } from "@/stores/Common";

import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

const store = usePermissionData();
const common = useCommonData();
const router = useRouter();

onMounted(async () => {
  document.querySelector("body").classList.add("play", "load");
  await common.actionCommonMemberList();
  await common.actionCommonPermissionName();
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(async () => {
  const whiteList = ["GroupList", "GroupAdd", "GroupEdit"];
  if (whiteList.indexOf(router.options.history.state.current.split("/")[1]) < 0)
    sessionStorage.removeItem("storeData");
  sessionStorage.removeItem("isReload");
  // store.$reset();
});

// 送出
const send = async () => {
  if (document.querySelector(".errorType")) {
    const target = document.querySelector(".errorType");
    const height = target.offsetTop - 98;
    window.scroll({
      top: height,
      behavior: "smooth",
    });
  } else {
    document.querySelector("body").classList.add("play", "add");
    await store.actionPostPermissionIndex();
    document.querySelector("body").classList.remove("play", "add");
    router.push("/GroupList");
  }
};
const onSubmit = () => {
  send();
};

// 權限群組控制
const switchP = (e) => {
  if (e.isRead != true) {
    e.isCreate = false;
    e.isUpdate = false;
    e.isDelete = false;
    e.subMenus.find((item) => {
      item.isCreate = false;
      item.isUpdate = false;
      item.isDelete = false;
      item.isRead = false;
    });
  }
};

const switchC = (e) => {
  e.isRead = true;
};

const switchSP = (e) => {
  if (e.isRead != true) {
    e.isCreate = false;
    e.isUpdate = false;
    e.isDelete = false;
  }
};

const switchSC = (e, i) => {
  e.isRead = true;
  i.isRead = true;
};

// 名單
const nowMember = ref([]);
const add = (i) => {
  nowMember.value.push(common.dropdown_memberList.infos[i]);
  common.dropdown_memberList.infos.splice(i, 1);
  const memberId = nowMember.value.map((item) => {
    return item.memberId;
  });
  store.paramPost.memberIds = memberId;
};
const del = (i) => {
  common.dropdown_memberList.infos.push(nowMember.value[i]);
  common.dropdown_memberList.infos.sort((a, b) => {
    return a.sort - b.sort;
  });
  nowMember.value.splice(i, 1);
  const memberId = nowMember.value.map((item) => {
    return item.memberId;
  });
  store.paramPost.memberIds = memberId;
};

const searchText = ref("");

// 驗證群組名稱重複
const verifyResult = ref(false);
const verify = () => {
  const verifyName = common.dropdown_permissionName.infos.find((item) => {
    return item === store.paramPost.permissionName;
  });
  if (verifyName) {
    verifyResult.value = true;
  } else {
    verifyResult.value = false;
  }
};

// 基本驗證
const schema = yup.object({
  pName: yup.string().required("請輸入群組名稱"),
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
      id="PermissionForm"
      name="PermissionForm"
      @submit="onSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
      autocomplete="off"
    >
      <div class="row">
        <div class="col-lg-6">
          <label
            class="textType"
            :class="{ errorType: errors.pName || verifyResult }"
          >
            <span class="sTitle">群組名稱*</span>
            <Field
              type="text"
              name="pName"
              placeholder="必填"
              v-model="store.paramPost.permissionName"
              @change="verify()"
            />
            <p class="errorMessage" v-if="errors.pName">
              {{ errors.pName }}
            </p>
            <p class="errorMessage" v-if="verifyResult">群組名稱不可重複</p>
          </label>
        </div>

        <div class="col-lg-6">
          <label class="textType">
            <span class="sTitle">備註</span>
            <textarea v-model="store.paramPost.remark"></textarea>
          </label>
        </div>

        <div class="col-lg-6">
          <span class="sTitle">權限</span>
          <ul class="permissionsBox">
            <li v-for="item in store.paramPost.menuPermissions">
              <div class="RCBox">
                <div class="box">
                  <label
                    ><input
                      type="checkbox"
                      name="type"
                      v-model="item.isRead"
                      @change="switchP(item)"
                    /><b></b>
                    {{ item.menuName }}
                  </label>
                </div>
                <div class="switchBox" v-if="item.subMenus == ''">
                  <template v-if="item.menuId =REDACTED">
                    <label></label>
                    <label>
                      <input
                        type="checkbox"
                        v-model="item.isUpdate"
                        @change="switchC(item)"
                      />
                      <b>編輯</b>
                    </label>
                    <label></label>
                  </template>
                  <template v-else>
                    <label>
                      <input
                        type="checkbox"
                        v-model="item.isCreate"
                        @change="switchC(item)"
                      />
                      <b>新增</b>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        v-model="item.isUpdate"
                        @change="switchC(item)"
                      />
                      <b>編輯</b>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        v-model="item.isDelete"
                        @change="switchC(item)"
                      />
                      <b>刪除</b>
                    </label>
                  </template>
                </div>
              </div>
              <div class="second" v-if="item.subMenus != ''">
                <div class="RCBox" v-for="itemSecond in item.subMenus">
                  <div class="box">
                    <label
                      ><input
                        type="checkbox"
                        name="type"
                        v-model="itemSecond.isRead"
                        @change="switchSP(itemSecond, item)"
                      /><b></b>
                      {{ itemSecond.menuName }}
                    </label>
                  </div>
                  <div class="switchBox">
                    <label>
                      <input
                        type="checkbox"
                        v-model="itemSecond.isCreate"
                        @change="switchSC(itemSecond, item)"
                      />
                      <b>新增</b>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        v-model="itemSecond.isUpdate"
                        @change="switchSC(itemSecond, item)"
                      />
                      <b>編輯</b>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        v-model="itemSecond.isDelete"
                        @change="switchSC(itemSecond, item)"
                      />
                      <b>刪除</b>
                    </label>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <div class="col-lg-6 pt_20">
          <ul class="permissionsBox">
            <li>
              <div class="RCBox">
                <div class="box">
                  <label
                    ><input
                      type="checkbox"
                      name="type"
                      v-model="store.param_struct.isRead"
                      @change="switchP(store.param_struct)"
                    /><b></b> {{ store.param_struct.menuName }}
                  </label>
                </div>

                <!-- <div class="switchBox bl">
                  <label>
                    <input
                      type="checkbox"
                      v-model="store.param_struct.isCreate"
                      @change="switchC(store.param_struct)"
                    />
                    <b>新增</b>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      v-model="store.param_struct.isUpdate"
                      @change="switchC(store.param_struct)"
                    />
                    <b>編輯</b>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      v-model="store.param_struct.isDelete"
                      @change="switchC(store.param_struct)"
                    />
                    <b>刪除</b>
                  </label>
                </div> -->
              </div>
              <div
                class="second"
                v-if="store.param_struct.menuPermissions.length"
              >
                <div
                  class="RCBox"
                  v-for="item in store.param_struct.menuPermissions"
                >
                  <div class="box">
                    <label
                      ><input
                        type="checkbox"
                        name="type"
                        v-model="item.isRead"
                        @change="switchSP(item, item)"
                      /><b></b>
                      {{ item.menuName }}
                    </label>
                  </div>
                  <div class="switchBox">
                    <label>
                      <input
                        type="checkbox"
                        v-model="item.isCreate"
                        @change="switchSC(item, item)"
                      />
                      <b>新增</b>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        v-model="item.isUpdate"
                        @change="switchSC(item, item)"
                      />
                      <b>編輯</b>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        v-model="item.isDelete"
                        @change="switchSC(item, item)"
                      />
                      <b>刪除</b>
                    </label>
                  </div>

                  <div v-if="item.subMenus !== ''" class="nextStage">
                    <div class="RCBox" v-for="itemSecond in item.subMenus">
                      <div class="box">
                        <label
                          ><input
                            type="checkbox"
                            name="type"
                            v-model="itemSecond.isRead"
                            @change="switchSP(itemSecond, item)"
                          /><b></b>
                          {{ itemSecond.menuName }}
                        </label>

                        <div
                          v-show="itemSecond.subMenus.length"
                          class="toggle"
                          :class="{ open: itemSecond.isShow }"
                          @click="itemSecond.isShow = !itemSecond.isShow"
                        ></div>
                      </div>
                      <div class="switchBox">
                        <label>
                          <input
                            type="checkbox"
                            v-model="itemSecond.isCreate"
                            @change="switchSC(itemSecond, item)"
                          />
                          <b></b>
                          <span>新增</span>
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            v-model="itemSecond.isUpdate"
                            @change="switchSC(itemSecond, item)"
                          />
                          <b></b>
                          <span>編輯</span>
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            v-model="itemSecond.isDelete"
                            @change="switchSC(itemSecond, item)"
                          />
                          <b></b>
                          <span>刪除</span>
                        </label>
                      </div>

                      <div class="nextBox" :class="{ open: itemSecond.isShow }">
                        <div
                          class="nextStage"
                          v-if="itemSecond.subMenus !== ''"
                        >
                          <div
                            class="RCBox"
                            v-for="itemThird in itemSecond.subMenus"
                          >
                            <div class="box">
                              <label
                                ><input
                                  type="checkbox"
                                  name="type"
                                  v-model="itemThird.isRead"
                                  @change="switchSP(itemThird, item)"
                                /><b></b>
                                {{ itemThird.menuName }}
                              </label>
                            </div>
                            <div class="switchBox">
                              <label>
                                <input
                                  type="checkbox"
                                  v-model="itemThird.isCreate"
                                  @change="switchSC(itemThird, item)"
                                />
                                <b></b>
                                <span>新增</span>
                              </label>
                              <label>
                                <input
                                  type="checkbox"
                                  v-model="itemThird.isUpdate"
                                  @change="switchSC(itemThird, item)"
                                />
                                <b></b>
                                <span>編輯</span>
                              </label>
                              <label>
                                <input
                                  type="checkbox"
                                  v-model="itemThird.isDelete"
                                  @change="switchSC(itemThird, item)"
                                />
                                <b></b>
                                <span>刪除</span>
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
        </div>

        <!-- <div class="col-lg-6">
          <label class="textType">
            <span class="sTitle">名單</span>
            <input
              type="text"
              placeholder="請輸入姓名或帳號搜尋"
              v-model="searchText"
            />
          </label>
          <ul class="userBox in">
            <template v-for="(item, i) in nowMember" :key="i">
              <li
                v-if="
                  item.memberName.includes(searchText) ||
                  item.memberAccount.includes(searchText)
                "
              >
                <div>
                  <p class="now" v-if="item.permissionName != ''">
                    {{ item.permissionName }}
                  </p>
                  <p>{{ item.memberName }}</p>
                  <p>{{ item.memberAccount }}</p>
                </div>
                <a href="javascript:;" title="移除" @click="del(i)">
                  <SvgImg name="del"></SvgImg>
                </a>
              </li>
            </template>
          </ul>
          <ul class="userBox">
            <template
              v-for="(item, i) in common.dropdown_memberList.infos"
              :key="i"
            >
              <li
                v-if="
                  item.memberName.includes(searchText) ||
                  item.memberAccount.includes(searchText)
                "
              >
                <a href="javascript:;" title="新增" @click="add(i)">
                  <SvgImg name="add"></SvgImg>
                </a>
                <div>
                  <p class="now" v-if="item.permissionName != ''">
                    {{ item.permissionName }}
                  </p>
                  <p>{{ item.memberName }}</p>
                  <p>{{ item.memberAccount }}</p>
                </div>
              </li>
            </template>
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
