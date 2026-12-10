import { defineStore } from "pinia";
import { apiPermissionIndex } from "@/api";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";

export const usePermissionData = defineStore("usePermissionData", () => {
  // post -------
  const int_param_post = {
    permissionName: "",
    remark: "",
    departmentIds: [],
    menuPermissions: [],
    unitContentPermissions: [],
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);
  const postPermission = async (param = param_post.value) => {
    try {
      const res = await apiPermissionIndex.apiPostPermission(param);
      return res;
    } catch (error) {
      
    }
  };

  // read -------
  const int_param_get = ref({
    PermissionId: null,
    Keyword: "",
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: true,
  });

  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const data_get = ref({ status: true });
  const getPermission = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiPermissionIndex.apiGetPermission(param);
      dataStore.info = res.data.info;
      dataStore.infos = res.data.infos;
      dataStore.totalCount = res.data.totalCount;
      dataStore.status = res.data.status;
      dataStore.errorMessage = res.data.errorMessage;
    } catch (error) {
      
    }
  };

  // put -------
  const param_put = ref({
    permissionId: 0,
    permissionName: "",
    remark: "",
    departmentIds: [],
    menuPermissions: [],
    unitContentPermissions: [],
  });

  const putPermission = async (param = param_put.value) => {
    try {
      const res = await apiPermissionIndex.apiPutPermission(param);

      return res;
    } catch (error) {
      
    }
  };

  // delete -------
  const deletePermission = async (id) => {
    try {
      const res = await apiPermissionIndex.apiDelPermission(id);
      return res;
    } catch (error) {
      
    }
  };

  // -------
  const paramPost = ref({
    permissionName: "",
    remark: "",
    memberIds: null,
    menuPermissions: [
      {
        menuId: 1,
        menuParentId: 0,
        menuName: "權限管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 1,
        subMenus: [
          {
            menuId: 7,
            menuParentId: 1,
            menuName: "群組管理",
            isCreate: false,
            isUpdate: false,
            isDelete: false,
            isRead: false,
            isShow: false,
            sort: 1,
            subMenus: [],
          },
          {
            menuId: 8,
            menuParentId: 1,
            menuName: "帳號管理",
            isCreate: false,
            isUpdate: false,
            isDelete: false,
            isRead: false,
            isShow: false,
            sort: 2,
            subMenus: [],
          },
        ],
      },
      {
        menuId: 2,
        menuParentId: 0,
        menuName: "首頁主視覺管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 2,
        subMenus: [],
      },
      {
        menuId: 3,
        menuParentId: 0,
        menuName: "首頁內容管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 3,
        subMenus: [],
      },
      {
        menuId: 6,
        menuParentId: 0,
        menuName: "網站架構管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 6,
        subMenus: [],
      },
      {
        menuId: 11,
        menuParentId: 0,
        menuName: "共用SEO管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 7,
        subMenus: [],
      },
      {
        menuId: 28,
        menuParentId: 0,
        menuName: "送審管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 7,
        subMenus: [],
      },
    ],
  });

  const param_struct = ref({
    menuId: 50,
    menuParentId: 0,
    menuName: "網站內容",
    isDelete: false,
    isRead: false,
    isShow: false,
    isUpdate: false,
    isCreate: false,
    memberIds: null,
    permissionName: "",
    remark: "",
    menuPermissions: [
      {
        menuId: 50,
        menuParentId: 0,
        menuName: "投資人關係",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 1,
        subMenus: [
          {
            menuId: 50,
            menuParentId: 0,
            menuName: "財務資訊",
            isCreate: false,
            isUpdate: false,
            isDelete: false,
            isRead: false,
            isShow: false,
            sort: 1,
            subMenus: [
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "每月營業資訊",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "法定財務揭露",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "年報",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "公司評等",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
            ],
          },
          {
            menuId: 50,
            menuParentId: 0,
            menuName: "股東專區",
            isCreate: false,
            isUpdate: false,
            isDelete: false,
            isRead: false,
            isShow: false,
            sort: 1,
            subMenus: [
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "持股重要宣導事項",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "股東會資訊",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "股東結構",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "股價資訊",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "股利資訊",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "股務代理",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "相關法規及申請表下載",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
            ],
          },
          {
            menuId: 50,
            menuParentId: 0,
            menuName: "活動與公告",
            isCreate: false,
            isUpdate: false,
            isDelete: false,
            isRead: false,
            isShow: false,
            sort: 1,
            subMenus: [
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "投資人活動",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
              {
                menuId: 50,
                menuParentId: 0,
                menuName: "重大訊息",
                isCreate: false,
                isUpdate: false,
                isDelete: false,
                isRead: false,
                isShow: false,
                sort: 1,
                subMenus: [],
              },
            ],
          },
          {
            menuId: 50,
            menuParentId: 0,
            menuName: "法說會資訊",
            isCreate: false,
            isUpdate: false,
            isDelete: false,
            isRead: false,
            isShow: false,
            sort: 1,
            subMenus: [],
          },
          {
            menuId: 50,
            menuParentId: 0,
            menuName: "投資人關係處理窗口",
            isCreate: false,
            isUpdate: false,
            isDelete: false,
            isRead: false,
            isShow: false,
            sort: 1,
            subMenus: [],
          },
        ],
      },
    ],
  });

  const paramGet = ref({
    permissionId: null,
    keyword: null,
    isPage: true,
    currentPage: 1,
    pageSize: 10,
    orderBy: null,
    IsDesc: true,
  });

  const dataList = ref({
    info: null,
    infos: [],
    totalCount: 0,
  });

  const paramDel = ref({ permissionId: null });

  const paramPut = ref({
    permissionId: 0,
    permissionName: "",
    remark: "",
    memberIds: null,
    menuPermissions: [
      {
        menuId: 1,
        menuParentId: 0,
        menuName: "權限管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 1,
        subMenus: [
          {
            menuId: 7,
            menuParentId: 1,
            menuName: "群組管理",
            isCreate: false,
            isUpdate: false,
            isDelete: false,
            isRead: false,
            isShow: false,
            sort: 1,
            subMenus: [],
          },
          {
            menuId: 8,
            menuParentId: 1,
            menuName: "帳號管理",
            isCreate: false,
            isUpdate: false,
            isDelete: false,
            isRead: false,
            isShow: false,
            sort: 2,
            subMenus: [],
          },
        ],
      },
      {
        menuId: 2,
        menuParentId: 0,
        menuName: "首頁主視覺管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 2,
        subMenus: [],
      },
      {
        menuId: 3,
        menuParentId: 0,
        menuName: "首頁內容管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 3,
        subMenus: [],
      },
      {
        menuId: 6,
        menuParentId: 0,
        menuName: "網站架構管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 6,
        subMenus: [],
      },
      {
        menuId: 11,
        menuParentId: 0,
        menuName: "共用SEO管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 7,
        subMenus: [],
      },
      {
        menuId: 28,
        menuParentId: 0,
        menuName: "送審管理",
        isCreate: false,
        isUpdate: false,
        isDelete: false,
        isRead: false,
        isShow: false,
        sort: 7,
        subMenus: [],
      },
    ],
  });

  const actionPostPermissionIndex = async () => {
    await apiPermissionIndex
      .apiPostPermission(paramPost.value)
      .then((res) => {});
  };
  const actionGetPermissionIndex = async () => {
    await apiPermissionIndex.apiGetPermission(paramGet.value).then((res) => {
      dataList.value.infos = res.data.infos;
      dataList.value.totalCount = res.data.totalCount;
    });
  };
  const actionGetPermissionEditIndex = async () => {
    await apiPermissionIndex.apiGetPermission(paramGet.value).then((res) => {
      paramPut.value.permissionId = res.data.infos[0].permissionId;
      paramPut.value.permissionName = res.data.infos[0].permissionName;
      const sourceData = res.data.infos[0].menuPermissionDatas;
      const original = paramPut.value.menuPermissions;

      original.map((item) => {
        const Lv1 = sourceData.find((src) => {
          return item.menuId =REDACTED;
        });

        if (!Lv1) return;

        item.isCreate = Lv1.isCreate;
        item.isDelete = Lv1.isDelete;
        item.isRead = Lv1.isRead;
        item.isUpdate = Lv1.isUpdate;

        item.subMenus.map((subItem) => {
          const Lv2 = Lv1.subMenus.find((src) => {
            return subItem.menuId =REDACTED;
            // return src.menuId =REDACTED;
          });

          if (!Lv2) return;

          subItem.isCreate = Lv2.isCreate;
          subItem.isDelete = Lv2.isDelete;
          subItem.isRead = Lv2.isRead;
          subItem.isUpdate = Lv2.isUpdate;
        });

        // sourceDataMap.map((sourceMap) => {
        //   if (item.menuId =REDACTED;
        //     });

        //     item.isCreate = sourceDataThis.isCreate;
        //     item.isDelete = sourceDataThis.isDelete;
        //     item.isRead = sourceDataThis.isRead;
        //     item.isUpdate = sourceDataThis.isUpdate;

        //      item.subMenus.map((originalSubMenus) => {
        //        sourceData.subMenus.map((sourceDataSubMenus) => {
        //          if (
        //            originalSubMenus.menuId =REDACTED;
        //            originalSubMenus.isDelete =
        //              sourceDataSubMenus.isDelete;
        //            originalSubMenus.isRead = sourceDataSubMenus.isRead;
        //            originalSubMenus.isUpdate =
        //              sourceDataSubMenus.isUpdate;
        //          }
        //        });
        //      });
        //   }
        // });
      });
    });
  };
  const actionDelPermissionIndex = async () => {
    await apiPermissionIndex.apiDelPermission(paramDel.value).then((res) => {});
  };
  const actionPutPermissionIndex = async () => {
    await apiPermissionIndex.apiPutPermission(paramPut.value).then((res) => {});
  };

  return {
    data_get,
    dataList,
    param_get,
    param_post,
    param_put,
    param_struct,
    paramDel,
    paramGet,
    paramPost,
    paramPut,

    actionDelPermissionIndex,
    actionGetPermissionEditIndex,
    actionGetPermissionIndex,
    actionPostPermissionIndex,
    actionPutPermissionIndex,
    deletePermission,
    getPermission,
    intParamGet,
    intParamPost,
    postPermission,
    putPermission,
  };
});
