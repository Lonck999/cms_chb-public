import {
  createRouter,
  createWebHistory,
  createWebHashHistory,
} from "vue-router";
import { computed } from "@vue/reactivity";

const menuInfo = computed(() => {
  const menu = JSON.parse(localStorage.getItem("menuInfo"));
  const menuStore = [];
  if (menu) {
    menu.map((i) => {
      menuStore.push(i);
      if (i?.subMenus?.length > 0) {
        i?.subMenus?.map((sub) => {
          menuStore.push(sub);
        });
      }
    });
  }

  return menuStore;
});

const isReview = computed(() => JSON.parse(localStorage.getItem("isReview")));
const isSuperManager = computed(() =>
  JSON.parse(localStorage.getItem("isSuperManager"))
);

const permissionDenied = (to, form, next) => {
  next({ name: "NoPermission", params: { pathMatch: to.fullPath.slice(1) } });
};

const router = createRouter({
  history: createWebHashHistory(),
  // history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      redirect: { name: "Login" },
    },
    {
      path: "/Login",
      name: "Login",
      component: () => import("@/views/Login.vue"),
    },
    {
      path: "/CMS/Login",
      name: "SSO",
      component: () => import("@/views/SSO.vue"),
    },
    {
      path: "/CMS/ADLogin",
      name: "AD",
      component: () => import("@/views/AD_Login.vue"),
    },
    {
      path: "/ForgetPassword",
      name: "ForgetPassword",
      component: () => import("@/views/ForgetPassword.vue"),
    },
    {
      path: "/ChangePassword",
      name: "ChangePassword",
      component: () => import("@/views/ChangePassword.vue"),
    },
    {
      path: "/",
      name: "Layout",
      component: () => import("@/views/layout.vue"),
      children: [
        {
          path: "/Index",
          name: "Index",
          component: () => import("@/views/Index.vue"),
        },
        {
          path: "/BannerList",
          name: "BannerList",
          component: () => import("@/views/Banner/BannerList.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "首頁主視覺管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/BannerAdd",
          name: "BannerAdd",
          component: () => import("@/views/Banner/BannerAdd.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "首頁主視覺管理"
            );

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/BannerEdit/:id",
          name: "BannerEdit",
          component: () => import("@/views/Banner/BannerEdit.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "首頁主視覺管理"
            );

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/BannerCategoryEdit/:id",
          name: "BannerCategoryEdit",
          component: () => import("@/views/Banner/BannerCategoryEdit.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "首頁主視覺管理"
            );

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/BannerSort",
          name: "BannerSort",
          component: () => import("@/views/Banner/BannerSort.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "首頁主視覺管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/MemberList",
          name: "MemberList",
          component: () => import("@/views/Permissions/MemberList.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "帳號管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/DepartmentList",
          name: "DepartmentList",
          component: () => import("@/views/Permissions/DepartmentList.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "單位管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/DepartmentAdd",
          name: "DepartmentAdd",
          component: () => import("@/views/Permissions/DepartmentAdd.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "單位管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/DepartmentEdit/:id",
          name: "DepartmentEdit",
          component: () => import("@/views/Permissions/DepartmentEdit.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "單位管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/GroupList",
          name: "GroupList",
          component: () => import("@/views/Permissions/GroupList.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "群組管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/GroupAdd",
          name: "GroupAdd",
          component: () => import("@/views/Permissions/GroupAdd.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "群組管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/GroupEdit/:id",
          name: "GroupEdit",
          component: () => import("@/views/Permissions/GroupEdit.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "群組管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/WebContentList",
          name: "WebContentList",
          component: () => import("@/views/WebContent/WebContentList.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "網站內容管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/WebContentEdit/:id/:backendId",
          name: "WebContentEdit",
          component: () => import("@/views/WebContent/WebContentEdit.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "網站內容管理"
            );

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/PasswordChange",
          name: "PasswordChange",
          component: () => import("@/views/ChangePassWord/ChangePassWord.vue"),
          props: { title: "修改密碼" },
        },
        {
          path: "/SiteStructureList",
          name: "SiteStructureList",
          component: () =>
            import("@/views/SiteStructure/SiteStructureList.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "網站架構管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/SiteStructureAdd",
          name: "SiteStructureAdd",
          component: () => import("@/views/SiteStructure/SiteStructureAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "網站架構管理"
            );

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/SiteStructureEdit/:id",
          name: "SiteStructureEdit",
          component: () =>
            import("@/views/SiteStructure/SiteStructureEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "網站架構管理"
            );

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/SiteStructureSort",
          name: "SiteStructureSort",
          component: () =>
            import("@/views/SiteStructure/SiteStructureSort.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "網站架構管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/SeoMangeEdit",
          name: "SeoMangeEdit",
          component: () => import("@/views/SeoMange/SeoMangeEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "共用SEO管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/ArchiveCenterList",
          name: "ArchiveCenterList",
          component: () =>
            import("@/views/ArchiveCenter/ArchiveCenterList.vue"),
          beforeEnter: (to, from, next) => {
            // permission -------
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "媒體資料庫"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/ArchiveCenterAdd",
          name: "ArchiveCenterAdd",
          component: () => import("@/views/ArchiveCenter/ArchiveCenterAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "媒體資料庫"
            );

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/ArchiveCenterEdit/:id",
          name: "ArchiveCenterEdit",
          component: () =>
            import("@/views/ArchiveCenter/ArchiveCenterEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "媒體資料庫"
            );

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/ReviewSet",
          name: "ReviewSet",
          component: () => import("@/views/ReviewSet/ReviewSet.vue"),
          // beforeEnter: (to, from, next) => {
          //   const target = menuInfo.value.find(
          //     (item) => item?.menuName_CN === "審核管理"
          //   );

          //   if (isSuperManager.value) next();
          //   else if (target) next();
          //   else permissionDenied(to, from, next);
          // },
        },
        {
          path: "/ShareholderList",
          name: "ShareholderList",
          component: () =>
            import("@/views/FnPage/Shareholder/ShareholderList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "股東會資訊");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/ShareholderAdd",
          name: "ShareholderAdd",
          component: () =>
            import("@/views/FnPage/Shareholder/ShareholderAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "股東會資訊");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/ShareholderEdit/:id",
          name: "ShareholderEdit",
          component: () =>
            import("@/views/FnPage/Shareholder/ShareholderEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "股東會資訊");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/FinancialQuarterlyList",
          name: "FinancialQuarterlyList",
          component: () =>
            import("@/views/FnPage/Financial/FinancialQuarterlyList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "法定財務揭露季報");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/FinancialQuarterlyAdd",
          name: "FinancialQuarterlyAdd",
          component: () =>
            import("@/views/FnPage/Financial/FinancialQuarterlyAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "法定財務揭露季報");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/FinancialQuarterlyEdit/:id",
          name: "FinancialQuarterlyEdit",
          component: () =>
            import("@/views/FnPage/Financial/FinancialQuarterlyEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "法定財務揭露季報");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/FinancialQuarterlySort",
          name: "FinancialQuarterlySort",
          component: () =>
            import("@/views/FnPage/Financial/FinancialQuarterlySort.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "法定財務揭露季報");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/FinancialAnnualList",
          name: "FinancialAnnualList",
          component: () =>
            import("@/views/FnPage/Financial/FinancialAnnualList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "年報");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/FinancialAnnualAdd",
          name: "FinancialAnnualAdd",
          component: () =>
            import("@/views/FnPage/Financial/FinancialAnnualAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "年報");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/FinancialAnnualEdit/:id",
          name: "FinancialAnnualEdit",
          component: () =>
            import("@/views/FnPage/Financial/FinancialAnnualEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "年報");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyRuleList",
          name: "CompanyRuleList",
          component: () =>
            import("@/views/FnPage/CompanyRule/CompanyRuleList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "內部重要政策規章");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyRuleAdd",
          name: "CompanyRuleAdd",
          component: () =>
            import("@/views/FnPage/CompanyRule/CompanyRuleAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "內部重要政策規章");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyRuleEdit/:id",
          name: "CompanyRuleEdit",
          component: () =>
            import("@/views/FnPage/CompanyRule/CompanyRuleEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "內部重要政策規章");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },

        {
          path: "/CompanyRuleSort",
          name: "CompanyRuleSort",
          component: () =>
            import("@/views/FnPage/CompanyRule/CompanyRuleSort.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "內部重要政策規章");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyRuleTypeList",
          name: "CompanyRuleTypeList",
          component: () => import("@/views/FnPage/Category/CategoryList.vue"),
          props: {
            ParameterType: "CompanyRuleType",
            routeHead: "CompanyRuleType",
            backToList: "CompanyRuleList",
          },
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "內部重要政策規章");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyRuleTypeAdd",
          name: "CompanyRuleTypeAdd",
          component: () => import("@/views/FnPage/Category/CategoryAdd.vue"),
          props: {
            ParameterType: "CompanyRuleType",
            routeHead: "CompanyRuleType",
          },
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "內部重要政策規章");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyRuleTypeEdit/:id",
          name: "CompanyRuleTypeEdit",
          component: () => import("@/views/FnPage/Category/CategoryEdit.vue"),
          props: {
            ParameterType: "CompanyRuleType",
            routeHead: "CompanyRuleType",
          },
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "內部重要政策規章");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/DirectorResolutionList",
          name: "DirectorResolutionList",
          component: () =>
            import(
              "@/views/FnPage/DirectorResolution/DirectorResolutionList.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) => lv2.menuName_CN === "董事會重要決議事項"
              );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/DirectorResolutionAdd",
          name: "DirectorResolutionAdd",
          component: () =>
            import(
              "@/views/FnPage/DirectorResolution/DirectorResolutionAdd.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) => lv2.menuName_CN === "董事會重要決議事項"
              );

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/DirectorResolutionEdit/:id",
          name: "DirectorResolutionEdit",
          component: () =>
            import(
              "@/views/FnPage/DirectorResolution/DirectorResolutionEdit.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) => lv2.menuName_CN === "董事會重要決議事項"
              );

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/MonthlyIncomeList",
          name: "MonthlyIncomeList",
          component: () =>
            import("@/views/FnPage/MonthlyIncome/MonthlyIncomeList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "每月營業收益");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/MonthlyIncomeAdd",
          name: "MonthlyIncomeAdd",
          component: () =>
            import("@/views/FnPage/MonthlyIncome/MonthlyIncomeAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "每月營業收益");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/MonthlyIncomeEdit/:id",
          name: "MonthlyIncomeEdit",
          component: () =>
            import("@/views/FnPage/MonthlyIncome/MonthlyIncomeEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "每月營業收益");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/InvestorCallList",
          name: "InvestorCallList",
          component: () =>
            import("@/views/FnPage/InvestorCall/InvestorCallList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "法說會資訊");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/InvestorCallAdd",
          name: "InvestorCallAdd",
          component: () =>
            import("@/views/FnPage/InvestorCall/InvestorCallAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "法說會資訊");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/InvestorCallEdit/:id",
          name: "InvestorCallEdit",
          component: () =>
            import("@/views/FnPage/InvestorCall/InvestorCallEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "法說會資訊");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CalendarList",
          name: "CalendarList",
          component: () => import("@/views/FnPage/Calendar/CalendarList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "投資人活動");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CalendarAdd",
          name: "CalendarAdd",
          component: () => import("@/views/FnPage/Calendar/CalendarAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "投資人活動");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CalendarEdit/:id",
          name: "CalendarEdit",
          component: () => import("@/views/FnPage/Calendar/CalendarEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "投資人活動");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyFormList",
          name: "CompanyFormList",
          component: () =>
            import("@/views/FnPage/CompanyForm/CompanyFormList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) => lv2.menuName_CN === "相關法規及申請表下載"
              );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyFormAdd",
          name: "CompanyFormAdd",
          component: () =>
            import("@/views/FnPage/CompanyForm/CompanyFormAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) => lv2.menuName_CN === "相關法規及申請表下載"
              );

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyFormEdit/:id",
          name: "CompanyFormEdit",
          component: () =>
            import("@/views/FnPage/CompanyForm/CompanyFormEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) => lv2.menuName_CN === "相關法規及申請表下載"
              );

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyFormSort",
          name: "CompanyFormSort",
          component: () =>
            import("@/views/FnPage/CompanyForm/CompanyFormSort.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) => lv2.menuName_CN === "相關法規及申請表下載"
              );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyFormTypeList",
          name: "CompanyFormTypeList",
          component: () => import("@/views/FnPage/Category/CategoryList.vue"),
          props: {
            ParameterType: "CompanyFormType",
            routeHead: "CompanyFormType",
            backToList: "CompanyFormList",
          },
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "內部重要政策規章");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },

        {
          path: "/CompanyFormTypeAdd",
          name: "CompanyFormTypeAdd",
          component: () => import("@/views/FnPage/Category/CategoryAdd.vue"),
          props: {
            ParameterType: "CompanyFormType",
            routeHead: "CompanyFormType",
          },
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "內部重要政策規章");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CompanyFormTypeEdit/:id",
          name: "CompanyFormTypeEdit",
          component: () => import("@/views/FnPage/Category/CategoryEdit.vue"),
          props: {
            ParameterType: "CompanyFormType",
            routeHead: "CompanyFormType",
          },
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "內部重要政策規章");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CSRList",
          name: "CSRList",
          component: () => import("@/views/FnPage/CSR/CSRList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "永續績效成果");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },

        {
          path: "/CSRAdd",
          name: "CSRAdd",
          component: () => import("@/views/FnPage/CSR/CSRAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "永續績效成果");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CSREdit/:id",
          name: "CSREdit",
          component: () => import("@/views/FnPage/CSR/CSREdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "永續績效成果");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CSRSort",
          name: "CSRSort",
          component: () => import("@/views/FnPage/CSR/CSRSort.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "永續績效成果");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },

        {
          path: "/CSRTypeList",
          name: "CSRTypeList",
          component: () => import("@/views/FnPage/Category/CategoryList.vue"),
          props: {
            ParameterType: "SustainabilityPerformanceType",
            routeHead: "CSRType",
            backToList: "CSRList",
          },
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "永續績效成果");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },

        {
          path: "/CSRTypeAdd",
          name: "CSRTypeAdd",
          component: () => import("@/views/FnPage/Category/CategoryAdd.vue"),
          props: {
            ParameterType: "SustainabilityPerformanceType",
            routeHead: "CSRType",
          },
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "永續績效成果");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CSRTypeEdit/:id",
          name: "CSRTypeEdit",
          component: () => import("@/views/FnPage/Category/CategoryEdit.vue"),
          props: {
            ParameterType: "SustainabilityPerformanceType",
            routeHead: "CSRType",
          },
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "永續績效成果");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },

        {
          path: "/CertificationList",
          name: "CertificationList",
          component: () =>
            import("@/views/FnPage/Certification/CertificationList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "標準認證");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CertificationSort",
          name: "CertificationSort",
          component: () =>
            import("@/views/FnPage/Certification/CertificationSort.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "標準認證");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CertificationAdd",
          name: "CertificationAdd",
          component: () =>
            import("@/views/FnPage/Certification/CertificationAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "標準認證");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/CertificationEdit/:id",
          name: "CertificationEdit",
          component: () =>
            import("@/views/FnPage/Certification/CertificationEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "標準認證");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/DividendList",
          name: "DividendList",
          component: () => import("@/views/FnPage/Dividend/DividendList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "股利資訊");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/DividendAdd",
          name: "DividendAdd",
          component: () => import("@/views/FnPage/Dividend/DividendAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "股利資訊");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/DividendEdit/:id",
          name: "DividendEdit",
          component: () => import("@/views/FnPage/Dividend/DividendEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "股利資訊");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/DividendLink",
          name: "DividendLink",
          component: () => import("@/views/FnPage/Dividend/DividendLink.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "股利資訊");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/SocialMediaList",
          name: "SocialMediaList",
          component: () =>
            import("@/views/FnPage/SocialMedia/SocialMediaList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "社群媒體暨影音");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/SocialMediaAdd",
          name: "SocialMediaAdd",
          component: () =>
            import("@/views/FnPage/SocialMedia/SocialMediaAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "社群媒體暨影音");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/SocialMediaEdit/:id",
          name: "SocialMediaEdit",
          component: () =>
            import("@/views/FnPage/SocialMedia/SocialMediaEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "社群媒體暨影音");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/SocialMediaSort",
          name: "SocialMediaSort",
          component: () =>
            import("@/views/FnPage/SocialMedia/SocialMediaSort.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "社群媒體暨影音");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/PerformanceEvaluationList",
          name: "PerformanceEvaluationList",
          component: () =>
            import(
              "@/views/FnPage/PerformanceEvaluation/PerformanceEvaluationList.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "董事會績效評估");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/PerformanceEvaluationAdd",
          name: "PerformanceEvaluationAdd",
          component: () =>
            import(
              "@/views/FnPage/PerformanceEvaluation/PerformanceEvaluationAdd.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "董事會績效評估");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/PerformanceEvaluationEdit/:id",
          name: "PerformanceEvaluationEdit",
          component: () =>
            import(
              "@/views/FnPage/PerformanceEvaluation/PerformanceEvaluationEdit.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "董事會績效評估");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/ReportList",
          name: "ReportList",
          component: () => import("@/views/FnPage/Report/ReportList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "報告書下載");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/ReportAdd",
          name: "ReportAdd",
          component: () => import("@/views/FnPage/Report/ReportAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "報告書下載");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/ReportEdit/:id",
          name: "ReportEdit",
          component: () => import("@/views/FnPage/Report/ReportEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "報告書下載");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/InternalControlList",
          name: "InternalControlList",
          component: () =>
            import("@/views/FnPage/InternalControl/InternalControlList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) =>
                  lv2.menuName_CN === "機構投資人盡職治理守則遵循揭露專區"
              );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/InternalControlAdd",
          name: "InternalControlAdd",
          component: () =>
            import("@/views/FnPage/InternalControl/InternalControlAdd.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) =>
                  lv2.menuName_CN === "機構投資人盡職治理守則遵循揭露專區"
              );

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/InternalControlEdit/:id",
          name: "InternalControlEdit",
          component: () =>
            import("@/views/FnPage/InternalControl/InternalControlEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) =>
                  lv2.menuName_CN === "機構投資人盡職治理守則遵循揭露專區"
              );

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/StewardshipPrincipleList",
          name: "StewardshipPrincipleList",
          component: () =>
            import(
              "@/views/FnPage/StewardshipPrinciple/StewardshipPrincipleList.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) =>
                  lv2.menuName_CN === "機構投資人盡職治理守則遵循揭露專區"
              );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/StewardshipPrincipleAdd",
          name: "StewardshipPrincipleAdd",
          component: () =>
            import(
              "@/views/FnPage/StewardshipPrinciple/StewardshipPrincipleAdd.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) =>
                  lv2.menuName_CN === "機構投資人盡職治理守則遵循揭露專區"
              );

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/StewardshipPrincipleEdit/:id",
          name: "StewardshipPrincipleEdit",
          component: () =>
            import(
              "@/views/FnPage/StewardshipPrinciple/StewardshipPrincipleEdit.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) =>
                  lv2.menuName_CN === "機構投資人盡職治理守則遵循揭露專區"
              );

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/StewardshipPrincipleSort",
          name: "StewardshipPrincipleSort",
          component: () =>
            import(
              "@/views/FnPage/StewardshipPrinciple/StewardshipPrincipleSort.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) =>
                  lv2.menuName_CN === "機構投資人盡職治理守則遵循揭露專區"
              );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/StewardshipPrincipleLink",
          name: "StewardshipPrincipleLink",
          component: () =>
            import(
              "@/views/FnPage/StewardshipPrinciple/StewardshipPrincipleLink.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find(
                (lv2) =>
                  lv2.menuName_CN === "機構投資人盡職治理守則遵循揭露專區"
              );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/HomeContentEdit",
          name: "HomeContentEdit",
          component: () => import("@/views/HomeContent/HomeContentEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value.find(
              (lv1) => lv1?.menuName_CN === "首頁內容管理"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
          // beforeEnter
        },
        {
          path: "/SustainableDevelopList",
          name: "SustainableDevelopList",
          component: () =>
            import(
              "@/views/FnPage/SustainableDevelop/SustainableDevelopList.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "永續執行成效");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/SustainableDevelopAdd",
          name: "SustainableDevelopAdd",
          component: () =>
            import(
              "@/views/FnPage/SustainableDevelop/SustainableDevelopAdd.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "永續執行成效");

            if (isSuperManager.value) next();
            else if (!isReview.value && target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/SustainableDevelopEdit/:id",
          name: "SustainableDevelopEdit",
          component: () =>
            import(
              "@/views/FnPage/SustainableDevelop/SustainableDevelopEdit.vue"
            ),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "永續執行成效");

            if (from.name === "ReviewSet")
              sessionStorage.setItem("previous_page", "review_set");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/ShareStructureEdit",
          name: "ShareStructureEdit",
          component: () =>
            import("@/views/FnPage/ShareStructure/ShareStructureEdit.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value
              .find((lv1) => lv1?.menuName_CN === "程式頁管理")
              ?.subMenus?.find((lv2) => lv2.menuName_CN === "股東結構");

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/BehaviorList",
          name: "BehaviorList",
          component: () => import("@/views/Behavior/BehaviorList.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "行為紀錄"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },
        {
          path: "/Behavior/:id",
          name: "Behavior",
          component: () => import("@/views/Behavior/Behavior.vue"),
          beforeEnter: (to, from, next) => {
            const target = menuInfo.value.find(
              (item) => item?.menuName_CN === "行為紀錄"
            );

            if (isSuperManager.value) next();
            else if (target) next();
            else permissionDenied(to, from, next);
          },
        },

        // {
        //   path: "/ErrorPage",
        //   name: "ErrorPage",
        //   component: () => import("@/views/Error.vue"),
        // },
      ],
    },
    {
      path: "/Preview",
      name: "Preview",
      component: () => import("@/views/Preview/Preview.vue"),
    },
    {
      path: "/PreviewHome",
      name: "PreviewHome",
      component: () => import("@/views/Preview/PreviewHome.vue"),
    },
    {
      path: "/PreviewFnPage",
      name: "PreviewFnPage",
      component: () => import("@/views/Preview/PreviewFnPage.vue"),
    },
    {
      path: "/PreviewSiteStructure",
      name: "PreviewSiteStructure",
      component: () => import("@/views/Preview/PreviewSiteStructure.vue"),
    },
    {
      // ↓↓↓ 404 是遇到無法匹配的網址會跳轉到這一頁來，請放在最後一個。
      path: "/:pathMatch(.*)",
      name: "NoPermission",
      component: () => import("@/views/NoPermission.vue"),
    },
  ],

  scrollBehavior(to, from, savedPosition) {
    // return { top: 0 };
    // router.group = to.meta.group != from.meta.group;
    if (to.matched[1] === from.matched[1]) return;
    else return { top: 0 };
  },
});

export default router;
