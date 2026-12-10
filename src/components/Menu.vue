<script setup>
// import "@/assets/style/menu.scss";
import { ref, onMounted, watchEffect } from "vue";
import Mood from "@/components/Mood.vue";
import { useRoute, useRouter } from "vue-router";

import { useLoginData } from "@/stores/Login";
import { useMenuData } from "@/stores/Menu";
import { storeToRefs } from "pinia";

const store = useLoginData();

const store_menu = useMenuData();
const { menuInfo: menuLimit } = storeToRefs(store_menu);

const route = useRoute();
const router = useRouter();
const menuLimitInfo = JSON.parse(localStorage.getItem("menuInfo"));

onMounted(async () => {});

const focus = ref([]);
const toggle = (e) => {
  if (focus.value.indexOf(e) < 0) {
    focus.value.push(e);
  } else {
    focus.value.splice(focus.value.indexOf(e), 1);
  }
};
const memberJobTitle = JSON.parse(localStorage.getItem("memberJobTitle"));
const memberName = JSON.parse(localStorage.getItem("memberName"));
const ipAddress = JSON.parse(localStorage.getItem("ipAddress"));
const departmentName = JSON.parse(localStorage.getItem("departmentName"));
const loginTime = JSON.parse(localStorage.getItem("loginTime"));

// -------
const otherFocus = [
  "CalendarAdd",
  "CalendarEdit",
  "CalendarList",
  "CertificationAdd",
  "CertificationEdit",
  "CertificationList",
  "CertificationSort",
  "CompanyFormAdd",
  "CompanyFormEdit",
  "CompanyFormList",
  "CompanyFormSort",
  "CompanyRuleAdd",
  "CompanyRuleEdit",
  "CompanyRuleList",
  "CompanyRuleSort",
  "CSRAdd",
  "CSREdit",
  "CSRList",
  "CSRSort",
  "CSRTypeAdd",
  "CSRTypeEdit",
  "CSRTypeList",
  "DirectorAndAccountantAdd",
  "DirectorAndAccountantEdit",
  "DirectorAndAccountantList",
  "DirectorResolutionAdd",
  "DirectorResolutionEdit",
  "DirectorResolutionList",
  "DividendAdd",
  "DividendEdit",
  "DividendList",
  "FinancialAnnualAdd",
  "FinancialAnnualEdit",
  "FinancialAnnualList",
  "FinancialQuarterlyAdd",
  "FinancialQuarterlyEdit",
  "FinancialQuarterlyList",
  "FinancialQuarterlySort",
  "GenderDiversityInBoardAdd",
  "GenderDiversityInBoardEdit",
  "GenderDiversityInBoardList",
  "InternalControlAdd",
  "InternalControlEdit",
  "InternalControlList",
  "InvestorCallAdd",
  "InvestorCallEdit",
  "InvestorCallList",
  "MonthlyIncomeAdd",
  "MonthlyIncomeEdit",
  "MonthlyIncomeList",
  "PerformanceEvaluationAdd",
  "PerformanceEvaluationEdit",
  "PerformanceEvaluationList",
  "ReportAdd",
  "ReportEdit",
  "ReportList",
  "ShareholderAdd",
  "ShareholderEdit",
  "ShareholderList",
  "ShareStructureAdd",
  "ShareStructureEdit",
  "ShareStructureList",
  "SocialMediaAdd",
  "SocialMediaEdit",
  "SocialMediaList",
  "SocialMediaSort",
  "StewardshipPrincipleAdd",
  "StewardshipPrincipleEdit",
  "StewardshipPrincipleList",
  "StewardshipPrincipleSort",
  "SustainableDevelopAdd",
  "SustainableDevelopEdit",
  "SustainableDevelopList",
];
</script>

<template>
  <nav class="Menu">
    <div class="first">
      <h1>
        <router-link to="Index">
          <img src="@/assets/images/Logo.png" />
        </router-link>
      </h1>
      <div class="mood">
        <Mood></Mood>
      </div>
    </div>

    <div class="useInfo">
      <div class="card">
        <p>彰化銀行</p>
        <p>
          <!-- {{ departmentName }} -->
          <template v-if="!!departmentName">{{ departmentName }}：</template>
          {{ memberName }}
        </p>
        <p>{{ memberJobTitle }}</p>
      </div>
      <p>IP位置：{{ ipAddress }}</p>
      <!-- <p>登入時間：2023/01/05 PM 04:46</p> -->
      <p>登入時間：{{ loginTime }}</p>
    </div>

    <ul class="menuUl">
      <li v-if="menuLimitInfo?.find((i) => i.menuName_CN == '權限管理')">
        <router-link
          to=""
          class="permissions arrow"
          :class="{
            focus: focus.indexOf('Permissions') >= 0,
            now:
              route.name == 'GroupList' ||
              route.name == 'GroupAdd' ||
              route.name == 'GroupEdit' ||
              route.name == 'DepartmentList' ||
              route.name == 'DepartmentAdd' ||
              route.name == 'DepartmentEdit',
          }"
          @click="toggle('Permissions')"
          >權限管理</router-link
        >
        <ul
          v-if="
            focus.indexOf('Permissions') >= 0
          "
        >
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN == '權限管理')
                .subMenus?.find((i) => i.menuName_CN == '群組管理')?.isRead
            "
          >
            <router-link :to="{ name: 'GroupList' }" class=""
              >群組管理</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN == '權限管理')
                .subMenus?.find((i) => i.menuName_CN == '單位管理')?.isRead
            "
          >
            <router-link :to="{ name: 'DepartmentList' }" class=""
              >單位管理</router-link
            >
          </li>
          <!-- <li>
            <router-link :to="{ name: 'DepartmentList' }" class=""
              >單位管理 - 未權限</router-link
            >
          </li> -->
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN == '權限管理')
                .subMenus?.find((i) => i.menuName_CN == '帳號管理')?.isRead
            "
          >
            <router-link :to="{ name: 'MemberList' }" class=""
              >帳號管理</router-link
            >
          </li>
        </ul>
      </li>
      <li v-if="menuLimitInfo?.find((i) => i.menuName_CN == '首頁主視覺管理')">
        <router-link
          :to="{ name: 'BannerList' }"
          class="photo"
          :class="{
            now:
              route.name == 'BannerAdd' ||
              route.name == 'BannerList' ||
              route.name == 'BannerSort' ||
              route.name == 'BannerEdit',
          }"
          >首頁主視覺管理</router-link
        >
      </li>
      <li v-if="menuLimitInfo?.find((i) => i.menuName_CN == '首頁內容管理')">
        <router-link
          :to="{ name: 'HomeContentEdit' }"
          class="photo"
          :class="{ now: route.name == 'HomeContentEdit' }"
          >首頁內容管理</router-link
        >
      </li>
      <li>
        <router-link
          v-if="menuLimitInfo?.find((i) => i.menuName_CN === '程式頁管理')"
          to=""
          class="box arrow"
          :class="{
            focus: focus.indexOf('other') >= 0,
            now: otherFocus.includes(route.name),
          }"
          @click="toggle('other')"
          >程式頁管理</router-link
        >
        <ul
          v-if="focus.indexOf('other') >= 0"
        >
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '股東會資訊')?.isRead
            "
          >
            <router-link :to="{ name: 'ShareholderList' }"
              >股東會資訊</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '股東結構')?.isRead
            "
          >
            <router-link :to="{ name: 'ShareStructureEdit' }"
              >股東結構</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '法定財務揭露季報')
                ?.isRead
            "
          >
            <router-link :to="{ name: 'FinancialQuarterlyList' }"
              >法定財務揭露季報</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '董事會績效評估')
                ?.isRead
            "
          >
            <router-link :to="{ name: 'PerformanceEvaluationList' }"
              >董事會績效評估</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '報告書下載')?.isRead
            "
          >
            <router-link :to="{ name: 'ReportList' }">報告書下載</router-link>
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '年報')?.isRead
            "
          >
            <router-link :to="{ name: 'FinancialAnnualList' }"
              >年報</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '內部控制制度聲明書')
                ?.isRead
            "
          >
            <router-link :to="{ name: 'InternalControlList' }"
              >內部控制制度聲明書</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find(
                  (i) => i.menuName_CN === '機構投資人盡職治理守則遵循揭露專區'
                )?.isRead
            "
          >
            <router-link :to="{ name: 'StewardshipPrincipleList' }"
              >機構投資人盡職治理守則遵循揭露專區</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '內部重要政策規章')
                ?.isRead
            "
          >
            <router-link :to="{ name: 'CompanyRuleList' }"
              >內部重要政策規章</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '董事會重要決議事項')
                ?.isRead
            "
          >
            <router-link :to="{ name: 'DirectorResolutionList' }"
              >董事會重要決議事項</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '每月營業收益')?.isRead
            "
          >
            <router-link :to="{ name: 'MonthlyIncomeList' }"
              >每月營業收益</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '法說會資訊')?.isRead
            "
          >
            <router-link :to="{ name: 'InvestorCallList' }"
              >法說會資訊</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '投資人活動')?.isRead
            "
          >
            <router-link :to="{ name: 'CalendarList' }">投資人活動</router-link>
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '相關法規及申請表下載')
                ?.isRead
            "
          >
            <router-link :to="{ name: 'CompanyFormList' }"
              >相關法規及申請表下載</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '永續執行成效')?.isRead
            "
          >
            <router-link :to="{ name: 'SustainableDevelopList' }"
              >永續執行成效</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '永續績效成果')?.isRead
            "
          >
            <router-link :to="{ name: 'CSRList' }">永續績效成果</router-link>
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '標準認證')?.isRead
            "
          >
            <router-link :to="{ name: 'CertificationList' }"
              >標準認證</router-link
            >
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '股利資訊')?.isRead
            "
          >
            <router-link :to="{ name: 'DividendList' }">股利資訊</router-link>
          </li>
          <li
            v-if="
              menuLimitInfo
                ?.find((i) => i.menuName_CN === '程式頁管理')
                .subMenus?.find((i) => i.menuName_CN === '社群媒體暨影音')
                ?.isRead
            "
          >
            <router-link :to="{ name: 'SocialMediaList' }"
              >社群媒體暨影音</router-link
            >
          </li>
        </ul>
      </li>
      <li v-if="menuLimitInfo?.find((i) => i.menuName_CN == '網站內容管理')">
        <router-link
          :to="{ name: 'WebContentList' }"
          class="folders"
          :class="{
            now:
              route.name == 'WebContentList' || route.name == 'WebContentEdit',
          }"
          >網站內容管理</router-link
        >
      </li>
      <li v-if="menuLimitInfo?.find((i) => i.menuName_CN == '網站架構管理')">
        <router-link
          :to="{ name: 'SiteStructureList' }"
          class="architecture"
          :class="{
            now:
              route.name == 'SiteStructureList' ||
              route.name == 'SiteStructureAdd' ||
              route.name == 'SiteStructureSort' ||
              route.name == 'SiteStructureEdit',
          }"
          >網站架構管理</router-link
        >
      </li>
      <li v-if="menuLimitInfo?.find((i) => i.menuName_CN == '共用SEO管理')">
        <router-link
          :to="{ name: 'SeoMangeEdit' }"
          class="seo"
          :class="{
            now: route.name == 'SeoMangeEdit',
          }"
          >共用SEO管理</router-link
        >
      </li>

      <li v-if="menuLimitInfo?.find((i) => i.menuName_CN == '媒體資料庫')">
        <router-link
          :to="{ name: 'ArchiveCenterList' }"
          class="mediaList"
          :class="{
            now:
              route.name == 'ArchiveCenterList' ||
              route.name == 'ArchiveCenterAdd' ||
              route.name == 'ArchiveCenterEdit',
          }"
          >媒體資料庫</router-link
        >
      </li>

      <li v-if="menuLimitInfo?.find((i) => i.menuName_CN == '行為紀錄')">
        <router-link
          :to="{ name: 'BehaviorList' }"
          class="behaviorLog"
          :class="{
            now: route.name == 'BehaviorList' || route.name == 'Behavior',
          }"
          >行為紀錄</router-link
        >
      </li>

      <li>
        <router-link
          :to="{ name: 'ReviewSet' }"
          class="review"
          :class="{
            now: route.name == 'ReviewSet',
          }"
          >送審管理</router-link
        >
      </li>
    </ul>
  </nav>
</template>

<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

.Menu {
  width: 280px;
  border-right: 1px dotted #ddd;
  padding: 24px 20px 48px 20px;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  transition: left 0.2s ease-out;
  z-index: 4;
  background: var(--bg);
  overflow: auto;

  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  &::-webkit-scrollbar-thumb {
    width: 8px;
    border-radius: 8px;
    background-color: rgba($dark, 0.15);
  }

  &::-webkit-scrollbar-track {
    background-color: rgba($dark, 0.2);
    border-radius: 0.75rem;
  }

  @include rwd1199 {
    left: -280px;
    background: var(--bg);
    border: 0;
  }

  &.focus {
    @include rwd1199 {
      left: 0;
    }
  }

  .first {
    @include flex($jc: space-between);
    margin: 0 0 12px 0;
    h1 {
      width: 48px;
    }

    // :deep(.mood) {
    //   .dn {
    //     @include flex;
    //     b {
    //       width: 2px;
    //       height: 20px;
    //       background: #eee;
    //       margin: 0 10px;
    //       display: inline-block;
    //     }

    //     span {
    //       width: 16px;
    //       height: 16px;
    //       background: #fff;
    //       border-radius: 50%;
    //       border: 2px solid $dark;

    //       &.moon {
    //         background: $dark;
    //         box-shadow: none;
    //         opacity: 0.75;
    //         transform: scale(0.75);
    //       }

    //       // &.moon {
    //       //   width: 22px;
    //       //   opacity: 0.5;
    //       // }
    //     }

    //     &.night {
    //       span {
    //         transform: scale(0.75);
    //         opacity: 0.75;
    //         &.moon {
    //           opacity: 1;
    //           transform: scale(1);
    //           border: 2px solid #fff;
    //         }
    //       }
    //       // img {
    //       //   opacity: 0.5;
    //       //   &.moon {
    //       //     opacity: 1;
    //       //   }
    //       // }
    //     }
    //   }
    // }
  }

  .useInfo {
    margin: 0 0 32px 0;
    .card {
      border-radius: 16px;
      background: rgba(#919eab, 0.12);
      padding: 16px 24px;
      p {
        &:not(:first-child) {
          font-size: $f15;
          margin: 6px 0 0 0;
          color: var(--mainColorLightToLight);
        }
      }
    }

    > p {
      font-size: $f13;
      margin: 6px 0 0 0;
      padding-left: 24px;
      color: var(--mainColorLightToLight);
    }
  }

  .menuUl {
    a {
      padding: 16px 12px;
      border-radius: 8px;
      @include flex($jc: flex-start, $fw: no-wrap);

      &:hover {
        background: rgba(#919eab, 0.14);
      }

      &:before {
        content: "";
        width: 20px;
        height: 20px;
        display: inline-block;
        margin: 0 16px 0 0;
      }
    }

    > li {
      margin: 0 0 8px 0;

      > a {
        &.now {
          background: var(--mainFunction);
          color: var(--mainFunctionText);

          &.permissions {
            &:before {
              background: url(@/assets/images/icon/permissions_n.svg) no-repeat
                center;
              background-size: 20px;
            }
          }
          &.photo {
            &:before {
              background: url(@/assets/images/icon/photo_n.svg) no-repeat center;
              background-size: 20px;
            }
          }
          &.news {
            &:before {
              background: url(@/assets/images/icon/news_n.svg) no-repeat center;
              background-size: 20px;
            }
          }
          &.box {
            &:before {
              background: url(@/assets/images/icon/box_n.svg) no-repeat center;
              background-size: 20px;
            }
          }
          &.folders {
            &:before {
              background: url(@/assets/images/icon/folders_n.svg) no-repeat
                center;
              background-size: 20px;
            }
          }
          &.architecture {
            &:before {
              background: url(@/assets/images/icon/architecture_n.svg) no-repeat
                center;
              background-size: 20px;
            }
          }
          &.seo {
            &:before {
              background: url(@/assets/images/icon/seo_n.svg) no-repeat center;
              background-size: 20px;
            }
          }
          &.review {
            &:before {
              background: url(@/assets/images/icon/review_n.svg) no-repeat
                center;
              background-size: 20px;
            }
          }
          &.mediaList {
            &:before {
              background: url(@/assets/images/icon/mediaList_n.svg) no-repeat
                center;
              background-size: 20px;
            }
          }
          &.behaviorLog {
            &:before {
              background: url(@/assets/images/icon/behaviorLog_n.svg) no-repeat
                center;
              background-size: 20px;
            }
          }
        }

        &.arrow {
          position: relative;
          &:after {
            position: absolute;
            right: 8px;
            content: "";
            width: 16px;
            height: 16px;
            background: url(@/assets/images/icon/right-arrow.svg) center
              no-repeat;
            background-size: 6px;
            transition: transform 0.2s ease-out;
          }

          &.focus {
            &:after {
              transform: rotate(90deg);
            }
          }
        }

        &.permissions {
          &:before {
            background: url(@/assets/images/icon/permissions.svg) no-repeat
              center;
            background-size: 20px;
          }
        }
        &.photo {
          &:before {
            background: url(@/assets/images/icon/photo.svg) no-repeat center;
            background-size: 20px;
          }
        }
        &.news {
          &:before {
            background: url(@/assets/images/icon/news.svg) no-repeat center;
            background-size: 20px;
          }
        }
        &.box {
          &:before {
            background: url(@/assets/images/icon/box.svg) no-repeat center;
            background-size: 20px;
          }
        }
        &.folders {
          &:before {
            background: url(@/assets/images/icon/folders.svg) no-repeat center;
            background-size: 20px;
          }
        }
        &.architecture {
          &:before {
            background: url(@/assets/images/icon/architecture.svg) no-repeat
              center;
            background-size: 20px;
          }
        }
        &.seo {
          &:before {
            background: url(@/assets/images/icon/seo.svg) no-repeat center;
            background-size: 20px;
          }
        }
        &.review {
          &:before {
            background: url(@/assets/images/icon/review.svg) no-repeat center;
            background-size: 20px;
          }
        }

        &.mediaList {
          &:before {
            background: url(@/assets/images/icon/mediaList.svg) no-repeat center;
            background-size: 20px;
          }
        }
        &.behaviorLog {
          &:before {
            background: url(@/assets/images/icon/behaviorLog.svg) no-repeat
              center;
            background-size: 20px;
          }
        }
      }
    }

    ul {
      margin: 4px 0 0 0;
      li {
        a {
          color: var(--mainColorLightToLight);
          font-size: $f14;
          padding: 12px;

          &:before {
            width: 4px;
            height: 4px;
            border-radius: 50%;
            background: #ccc;
            opacity: 1;
            margin: 0 24px 0 8px;
          }
        }
      }
    }
  }
}
</style>
