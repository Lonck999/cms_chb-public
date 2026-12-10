<script setup>
import "@/assets/style/edit.scss";
import "@/assets/style/group.scss";
import SvgImg from "@/components/Svg.vue";
import { ref, onUnmounted } from "vue";

import { usePermissionData } from "@/stores/Permission";

import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

const pName = ref("");

onUnmounted(async () => {
  // store.$reset();
});

// 送出
const store = usePermissionData();
const send = async () => {
  if (document.querySelector(".errorType")) {    

  } else {
    await store.actionPermission();  
  }
  
};
const onSubmit = () => {  
  send();
};

// 名單
const data = ref([
  {
    name: "王筱涵",
    account: "mineyjoe",
    sort: 0,
  },
  {
    name: "陳大天",
    account: "qazwsxedc",
    sort: 1,
  },
  {
    name: "吳漢",
    account: "ilyl8177818",
    sort: 2,
  },
  {
    name: "馬小蘇",
    account: "mj1688412",
    sort: 3,
  },
  {
    name: "周米妮",
    account: "choumin",
    sort: 4,
  },
]);
const data2 = ref([]);
const add = (i) => {
  data2.value.push(data.value[i]);
  data.value.splice(i, 1);
};
const del = (i) => {
  data.value.push(data2.value[i]);
  data2.value.splice(i, 1);
  data.value.sort((a, b) => {
    return a.sort - b.sort;
  });
};

// 驗證群組名稱重複
const pNameData = ref(["aaa", "bbb", "ccc"]);
const verifyResult = ref(false);
const verify = () => {
  const verifyName = pNameData.value.find((item) => {
    return item === store.permissionPostData.permissionName;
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
              v-model="store.permissionPostData.permissionName"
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
            <textarea v-model="store.permissionPostData.remark"></textarea>
          </label>
        </div>
        <div class="col-lg-6">
          <span class="sTitle">權限</span>
          <ul class="permissionsBox">
            <li>
              <div class="RCBox">
                <div class="box">
                  <label
                    ><input type="checkbox" name="type" /><b></b>
                    權限管理
                  </label>
                </div>
              </div>
              <div class="second">
                <div class="RCBox">
                  <div class="box">
                    <label
                      ><input type="checkbox" name="type" /><b></b>
                      群組管理
                    </label>
                  </div>
                  <div class="switchBox">
                    <label>
                      <input type="checkbox" />
                      <b>新增</b>
                    </label>
                    <label>
                      <input type="checkbox" />
                      <b>編輯</b>
                    </label>
                    <label>
                      <input type="checkbox" />
                      <b>刪除</b>
                    </label>
                  </div>
                </div>
                <div class="RCBox">
                  <div class="box">
                    <label
                      ><input type="checkbox" name="type" /><b></b>
                      帳號管理
                    </label>
                  </div>
                  <div class="switchBox">
                    <label>
                      <input type="checkbox" />
                      <b>新增</b>
                    </label>
                    <label>
                      <input type="checkbox" />
                      <b>編輯</b>
                    </label>
                    <label>
                      <input type="checkbox" />
                      <b>刪除</b>
                    </label>
                  </div>
                </div>
              </div>
            </li>
            <li>
              <div class="RCBox">
                <div class="box">
                  <label
                    ><input type="checkbox" name="type" /><b></b>
                    首頁主視覺管理
                  </label>
                </div>
                <div class="switchBox">
                  <label>
                    <input type="checkbox" />
                    <b>新增</b>
                  </label>
                  <label>
                    <input type="checkbox" />
                    <b>編輯</b>
                  </label>
                  <label>
                    <input type="checkbox" />
                    <b>刪除</b>
                  </label>
                </div>
              </div>
            </li>
            <li>
              <div class="RCBox">
                <div class="box">
                  <label
                    ><input type="checkbox" name="type" /><b></b>
                    最新消息管理
                  </label>
                </div>
                <div class="switchBox">
                  <label>
                    <input type="checkbox" />
                    <b>新增</b>
                  </label>
                  <label>
                    <input type="checkbox" />
                    <b>編輯</b>
                  </label>
                  <label>
                    <input type="checkbox" />
                    <b>刪除</b>
                  </label>
                </div>
              </div>
            </li>
            <li>
              <div class="RCBox">
                <div class="box">
                  <label
                    ><input type="checkbox" name="type" /><b></b>
                    產品型錄管理
                  </label>
                </div>
              </div>
              <div class="second">
                <div class="RCBox">
                  <div class="box">
                    <label
                      ><input type="checkbox" name="type" /><b></b>
                      產品分類
                    </label>
                  </div>
                  <div class="switchBox">
                    <label>
                      <input type="checkbox" />
                      <b>新增</b>
                    </label>
                    <label>
                      <input type="checkbox" />
                      <b>編輯</b>
                    </label>
                    <label>
                      <input type="checkbox" />
                      <b>刪除</b>
                    </label>
                  </div>
                </div>
                <div class="RCBox">
                  <div class="box">
                    <label
                      ><input type="checkbox" name="type" /><b></b>
                      產品內容
                    </label>
                  </div>
                  <div class="switchBox">
                    <label>
                      <input type="checkbox" />
                      <b>新增</b>
                    </label>
                    <label>
                      <input type="checkbox" />
                      <b>編輯</b>
                    </label>
                    <label>
                      <input type="checkbox" />
                      <b>刪除</b>
                    </label>
                  </div>
                </div>
              </div>
            </li>
            <li>
              <div class="RCBox">
                <div class="box">
                  <label
                    ><input type="checkbox" name="type" /><b></b>
                    網站內容管理
                  </label>
                </div>
                <div class="switchBox">
                  <label>
                    <input type="checkbox" />
                    <b>新增</b>
                  </label>
                  <label>
                    <input type="checkbox" />
                    <b>編輯</b>
                  </label>
                  <label>
                    <input type="checkbox" />
                    <b>刪除</b>
                  </label>
                </div>
              </div>
            </li>
            <li>
              <div class="RCBox">
                <div class="box">
                  <label
                    ><input type="checkbox" name="type" /><b></b>
                    網站架構管理
                  </label>
                </div>
                <div class="switchBox">
                  <label>
                    <input type="checkbox" />
                    <b>新增</b>
                  </label>
                  <label>
                    <input type="checkbox" />
                    <b>編輯</b>
                  </label>
                  <label>
                    <input type="checkbox" />
                    <b>刪除</b>
                  </label>
                </div>
              </div>
            </li>
          </ul>
        </div>
        <div class="col-lg-6">
          <label class="textType">
            <span class="sTitle">名單</span>
            <input type="text" placeholder="請輸入姓名或帳號搜尋" />
          </label>
          <ul class="userBox in">
            <li v-for="(item, i) in data2" :key="i">
              <div>
                <p>{{ item.name }}</p>
                <p>{{ item.account }}</p>
              </div>
              <a href="javascript:;" title="移除" @click="del(i)">
                <SvgImg name="del"></SvgImg>
              </a>
            </li>
          </ul>
          <ul class="userBox">
            <li v-for="(item, i) in data" :key="i">
              <a href="javascript:;" title="新增" @click="add(i)">
                <SvgImg name="add"></SvgImg>
              </a>
              <div>
                <p>{{ item.name }}</p>
                <p>{{ item.account }}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </Form>
    <div class="btnBox editBtn">
      <button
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
