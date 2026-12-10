<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from "vue";
import { storeToRefs } from "pinia";

import { useRouter } from "vue-router";
import { useCommonData } from "@/stores/common";
import { useReviewData } from "@/stores/Review";
import { useGeneralStore } from "@/stores/General.js";

import { dateChange } from "@/assets/Javascript/index.js";

import SvgImg from "@/components/Svg.vue";
import LightBoxPure from "@/components/lightbox/LightBoxPure.vue";
import CalloutReview from "@/components/callout/CalloutReview.vue";
import LightBox from "@/components/LightBox.vue";
import ReviewBox from "@/components/review/ReviewBox.vue";
import Pagination from "@/components/Page.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import { useCloned } from "@vueuse/core";
import dayjs from "dayjs";

const router = useRouter();

const store_review = useReviewData();
const { data_get, param_get, param_postReview, param_postReviewDropdown } =
  storeToRefs(store_review);
const {
  getReview,
  intParamGetReviewData,
  intParamPostReview,
  postReviewDropdown,
  intParamPostReviewDropdown,
  getSubmitReview,
} = store_review;

const store_common = useCommonData();
const {
  dropdown_reviewTableName,
  dropdown_behaviorType,
  dropdown_reviewStatus,
} = storeToRefs(store_common);
const {
  getDropdownReviewTableName,
  getDropdownBehaviorType,
  getDropdownReviewStatus,
} = store_common;

const store_general = useGeneralStore();
const {} = storeToRefs(store_general);
const {} = store_general;

const isReview = JSON.parse(localStorage.getItem("isReview"));

const promises = ref([
  getDropdownReviewTableName(),
  getDropdownBehaviorType(),
  getDropdownReviewStatus(),
]);
onMounted(async () => {
  if (isReview) promises.value.push(getReview());
  else promises.value.push(getSubmitReview());

  document.querySelector("body").classList.add("play", "load");
  await Promise.all(promises.value);
  document.querySelector("body").classList.remove("play", "load");
});

onUnmounted(() => {
  sessionStorage.removeItem("fromReviewSet");
  intParamGetReviewData();
  intParamPostReview();
  intParamPostReviewDropdown();
});

async function refresh(resetPage) {
  try {
    document.querySelector("body").classList.add("play", "load");
    if (resetPage) param_get.value.CurrentPage = 1;
    isReview ? await getReview() : await getSubmitReview();

    document.querySelector("body").classList.remove("play", "load");
  } catch (error) {
    
  }
}

const pageParamChange = (type, param) => {
  param_get.value[type] = param;
  refresh(type === "PageSize" ? true : false);
};

// table content trans ----------------
const emptyCheck = (value) => {
  return value ? value : "-";
};

// -------------------------------
const allSelectBtn = ref(false);
// const allSelectBtnWatch = computed(() => {
//   if (data_get.value.length > 0) {
//     allSelectBtn.value = !data_get.value.find((e) => {
//       return e.check == false;
//     });
//   } else {
//     return false;
//   }
// });
const allSelect = () => {
  data_get.value.infos.forEach((i) => {
    i.check = allSelectBtn.value;
  });
};

// 批次才會用到，狀況就會試同一個單元 ---
const reviewList_link = ref([]);
const reviewList = ref([]);
const pass = async (isPass) => {
  const now = ref(param_get.value.TableName);

  param_postReview.value.reviewList = [];
  param_postReviewDropdown.value.dropDowns = [];
  // param_postReviewDropdown.value.parameterType =
  //   "SustainabilityPerformanceType";

  data_get.value.infos.forEach((item) => {
    if (!item.check) return;

    // 這裡要透過 review category 來判斷該項目的審核類型
    // 暫時使用特例的方式處理 link 審核 ---
    if (item.reviewCategory === "DropDown") {
      param_postReviewDropdown.value.parameterType = item.tableEngName;
      param_postReviewDropdown.value.dropDowns.push({
        reviewDropDownId: item.backStageId,
        isSuccessReview: isPass,
        reviewrRemark: "",
      });
    } else if (item.reviewCategory === "Link") {
      reviewList_link.value.push({
        isSortReview: false,
        isSuccessReview: isPass,
        reviewBackStageId: 0,
        reviewrRemark: "",
      });
    } else {
      param_postReview.value.reviewList.push({
        reviewBackStageId: item.backStageId,
        isSuccessReview: isPass,
        reviewrRemark: "",
        isSortReview: item.reviewCategory === "Sort",
      });
    }
  });

  document.querySelector("body").classList.add("play", "add");
  // temporary link review ---
  if (reviewList_link.value?.length) {
    store_review.postReviewStewardshipPrincipleLink({
      reviewList: reviewList_link.value,
    });

    reviewList_link.value = [];
  }

  // temporary category review ---
  if (param_postReviewDropdown.value.dropDowns?.length) {
    const res = await postReviewDropdown();
  }

  if (param_postReview.value.reviewList?.length) {
    switch (now.value) {
      case "KeyVisualsBackStage":
        await store_review.postReviewVisual(param_postReview.value);
        break;
      case "KeyVisualCategoriesBackStage":
        await store_review.postReviewBanner(param_postReview.value);
        break;
      case "HomeContentsBackStage":
        await store_review.postReviewHomeContent(param_postReview.value);
        break;
      case "ShareholdersBackStage":
        await store_review.postReviewShareholder(param_postReview.value);
        break;
      case "FinancialQuarterliesBackStage":
        await store_review.postReviewFinancialQuarterly(param_postReview.value);
        break;
      case "PerformanceEvaluationsBackStage":
        await store_review.postReviewPerformanceEvaluation(
          param_postReview.value
        );
        break;
      case "ReportsBackStage":
        await store_review.postReviewReport(param_postReview.value);
        break;

      case "FinancialAnnualsBackStage":
        await store_review.postReviewFinancialAnnual(param_postReview.value);
        break;
      case "InternalControlsBackStage":
        await store_review.postReviewInternalControl(param_postReview.value);
        break;
      case "StewardshipPrinciplesBackStage":
        await store_review.postReviewStewardshipPrinciple(
          param_postReview.value
        );
        break;
      case "CompanyRuleListsBackStage":
        await store_review.postReviewCompanyRule(param_postReview.value);
        break;
      case "DirectorResolutionsBackStage":
        await store_review.postReviewDirectorResolution(param_postReview.value);
        break;
      case "MonthlyOperatingIncomeStatementsBackStage":
        await store_review.postReviewMonthlyIncome(param_postReview.value);
        break;
      case "InvestorCallsBackStage":
        await store_review.postReviewInvestorCall(param_postReview.value);
        break;
      case "CalendarsBackStage":
        await store_review.postReviewCalendar(param_postReview.value);
        break;
      case "CompanyFormsBackStage":
        await store_review.postReviewCompanyForm(param_postReview.value);
        break;
      case "SustainabilityPerformancesBackStage":
        await store_review.postReviewCSR(param_postReview.value);
        break;
      case "CertificationsBackStage":
        await store_review.postReviewCertification(param_postReview.value);
        break;
      case "DividendsBackStage":
        await store_review.postReviewDividend(param_postReview.value);
        break;
      case "SocialMediasBackStage":
        await store_review.postReviewSocialMedia(param_postReview.value);
        break;
      case "SustainableDevelopsBackStage":
        await store_review.postReviewSustainableDevelop(param_postReview.value);
        break;

      case "UnitsContentBackStage":
        await store_review.postReviewUnitContent(param_postReview.value);
        break;
      case "UnitsBackStage":
        await store_review.postReviewUnit(param_postReview.value);
        break;
      case "ShareholderStructuresBackStage":
        await store_review.postReviewShareStructure(param_postReview.value);
        break;
      case "ArchiveCenter":
        await store_review.postReviewArchive(param_postReview.value);
        break;
    }
  }

  await getReview();
  allSelectBtn.value = false;
  document.querySelector("body").classList.remove("play", "add");
};

// 2024 preview v2.0 -------
const preview_presetting = async (target) => {
  sessionStorage.setItem("fromReviewSet", true);
  const windowName = `newWindow${Date.now()}`;
  switch (target.tableEngName) {
    case "HomeContentsBackStage":
      window.open(
        router.resolve({
          name: "HomeContentEdit",
        })?.href,
        windowName
      );
      break;
    case "ShareholdersBackStage":
      window.open(
        router.resolve({
          name: "ShareholderEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "FinancialQuarterliesBackStage":
      window.open(
        router.resolve({
          name: "FinancialQuarterlyEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "PerformanceEvaluationsBackStage":
      window.open(
        router.resolve({
          name: "PerformanceEvaluationEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "ReportsBackStage":
      window.open(
        router.resolve({
          name: "ReportEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;

    case "FinancialAnnualsBackStage":
      window.open(
        router.resolve({
          name: "FinancialAnnualEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "InternalControlsBackStage":
      window.open(
        router.resolve({
          name: "InternalControlEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "StewardshipPrinciplesBackStage":
      window.open(
        router.resolve({
          name: "StewardshipPrincipleEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "CompanyRuleListsBackStage":
      window.open(
        router.resolve({
          name: "CompanyRuleEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "DirectorResolutionsBackStage":
      window.open(
        router.resolve({
          name: "DirectorResolutionEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "MonthlyOperatingIncomeStatementsBackStage":
      window.open(
        router.resolve({
          name: "MonthlyIncomeEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "InvestorCallsBackStage":
      window.open(
        router.resolve({
          name: "InvestorCallEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "CalendarsBackStage":
      window.open(
        router.resolve({
          name: "CalendarEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "CompanyFormsBackStage":
      window.open(
        router.resolve({
          name: "CompanyFormEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "SustainabilityPerformancesBackStage":
      window.open(
        router.resolve({
          name: "CSREdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "CertificationsBackStage":
      window.open(
        router.resolve({
          name: "CertificationEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "DividendsBackStage":
      window.open(
        router.resolve({
          name: "DividendEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "SocialMediasBackStage":
      window.open(
        router.resolve({
          name: "SocialMediaEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "SustainableDevelopsBackStage":
      window.open(
        router.resolve({
          name: "SustainableDevelopEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "ShareholderStructuresBackStage":
      window.open(
        router.resolve({
          name: "ShareStructureEdit",
        })?.href,
        windowName
      );
      break;
    case "UnitsContentBackStage":
      window.open(
        router.resolve({
          name: "WebContentEdit",
          params: {
            id: target.unitId,
            backendId: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;
    case "UnitsBackStage":
      window.open(
        router.resolve({
          name: "SiteStructureEdit",
          params: {
            id: target.backStageId,
          },
        })?.href,
        windowName
      );
      break;

    default:
      sessionStorage.removeItem("fromReviewSet");
      break;
  }
};

// review light box ------
const int_param_review = {
  isSortReview: false,
  isSuccessReview: "",
  reviewBackStageId: null,
  reviewrRemark: "",
};

// -------
const { cloned: param_review, sync: intParamReview } =
  useCloned(int_param_review);
const show_reviewLightbox = ref(false);
const data_review = ref({});
const error_review = ref(false);

const reviewBoxOpen = (item) => {
  show_reviewLightbox.value = true;

  data_review.value = item;
  param_review.value.reviewBackStageId = item.backStageId;
  param_review.value.isSortReview = item.reviewCategory === "Sort";
};

const reviewBoxClose = () => {
  show_reviewLightbox.value = false;
  error_review.value = false;
  data_review.value = {};
  intParamReview();
};

// sort 審核用的是原單元一樣的 review api -------
const post_errorMessage = ref("");
const showLightBox = ref(false);

const reviewSubmit = async () => {
  try {
    if (!param_review.value.isSuccessReview) return (error_review.value = true);

    document.querySelector("body").classList.add("play", "save");

    const param = { reviewList: [param_review.value] };
    let res;

    if (data_review.value.reviewCategory === "DropDown") {
      param_postReviewDropdown.value.dropDowns[0].reviewDropDownId =
        data_review.value.backStageId;
      param_postReviewDropdown.value.dropDowns[0].isSuccessReview =
        param_review.value.isSuccessReview;
      param_postReviewDropdown.value.dropDowns[0].reviewrRemark =
        param_review.value.reviewrRemark;
      param_postReviewDropdown.value.parameterType =
        data_review.value.tableEngName;

      res = await postReviewDropdown();
    } else if (data_review.value.reviewCategory === "Link") {
      switch (data_review.value.tableEngName) {
        case "DividendsBackStage":
          res = await store_review.postReviewDividendLink(param);
          break;
        case "StewardshipPrinciplesBackStage":
          res = await store_review.postReviewStewardshipPrincipleLink(param);
          break;

        default:
          break;
      }
    } else {
      switch (data_review.value.tableEngName) {
        case "KeyVisualsBackStage":
          res = await store_review.postReviewVisual(param);
          break;
        case "KeyVisualCategoriesBackStage":
          res = await store_review.postReviewBanner(param);
          break;
        case "HomeContentsBackStage":
          res = await store_review.postReviewHomeContent(param);
          break;
        case "ShareholdersBackStage":
          res = await store_review.postReviewShareholder(param);
          break;
        case "FinancialQuarterliesBackStage":
          res = await store_review.postReviewFinancialQuarterly(param);
          break;
        case "PerformanceEvaluationsBackStage":
          res = await store_review.postReviewPerformanceEvaluation(param);
          break;
        case "ReportsBackStage":
          res = await store_review.postReviewReport(param);
          break;
        case "FinancialAnnualsBackStage":
          res = await store_review.postReviewFinancialAnnual(param);
          break;
        case "InternalControlsBackStage":
          res = await store_review.postReviewInternalControl(param);
          break;
        case "StewardshipPrinciplesBackStage":
          res = await store_review.postReviewStewardshipPrinciple(param);
          break;
        case "CompanyRuleListsBackStage":
          res = await store_review.postReviewCompanyRule(param);
          break;
        case "DirectorResolutionsBackStage":
          res = await store_review.postReviewDirectorResolution(param);
          break;
        case "MonthlyOperatingIncomeStatementsBackStage":
          res = await store_review.postReviewMonthlyIncome(param);
          break;
        case "InvestorCallsBackStage":
          res = await store_review.postReviewInvestorCall(param);
          break;
        case "CalendarsBackStage":
          res = await store_review.postReviewCalendar(param);
          break;
        case "CompanyFormsBackStage":
          res = await store_review.postReviewCompanyForm(param);
          break;
        case "SustainabilityPerformancesBackStage":
          res = await store_review.postReviewCSR(param);
          break;
        case "CertificationsBackStage":
          res = await store_review.postReviewCertification(param);
          break;
        case "DividendsBackStage":
          res = await store_review.postReviewDividend(param);
          break;
        case "SocialMediasBackStage":
          res = await store_review.postReviewSocialMedia(param);
          break;
        case "SustainableDevelopsBackStage":
          res = await store_review.postReviewSustainableDevelop(param);
          break;
        case "UnitsContentBackStage":
          res = await store_review.postReviewUnitContent(param);
          break;
        case "UnitsBackStage":
          res = await store_review.postReviewUnit(param);
          break;
        case "ShareholderStructuresBackStage":
          res = await store_review.postReviewShareStructure(param);
          break;
        case "ArchiveCenter":
          res = await store_review.postReviewArchive(param);
          break;
      }
    }

    if (res.data.status) {
    } else {
      reviewBoxClose();
      post_errorMessage.value = res.data.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("play", "save");
      return;
    }

    reviewBoxClose();
    await getReview();

    document.querySelector("body").classList.remove("play", "save");
  } catch (error) {
    
  }
};

// -------
const goToEditPage = (item) => {
  if (item.reviewCategory === "DropDown") {
    switch (item.tableEngName) {
      case "CompanyRuleType":
        router.push({
          name: "CompanyRuleTypeEdit",
          params: { id: item.backStageId },
        });
        break;
      case "CompanyFormsType":
        router.push({
          name: "CompanyFormTypeEdit",
          params: { id: item.backStageId },
        });
        break;
      case "SustainabilityPerformanceType":
        router.push({
          name: "CSRTypeEdit",
          params: { id: item.backStageId },
        });
        break;
    }
  } else if (item.reviewCategory === "Link") {
    switch (item.tableEngName) {
      case "DividendsBackStage":
        router.push({ name: "DividendLink" });
        break;
      case "StewardshipPrinciplesBackStage":
        router.push({ name: "StewardshipPrincipleLink" });
        break;
    }
  } else if (item.reviewCategory === "Sort") {
    switch (item.tableEngName) {
      case "KeyVisualsBackStage":
        router.push({ name: "BannerSort" });
        break;
      case "UnitsBackStage":
        router.push({ name: "SiteStructureSort" });
        break;
      case "FinancialQuarterliesBackStage":
        router.push({ name: "FinancialQuarterlySort" });
        break;
      case "CompanyRuleListsBackStage":
        router.push({ name: "CompanyRuleSort" });
        break;
      case "CompanyFormsBackStage":
        router.push({ name: "CompanyFormSort" });
        break;
      case "SustainabilityPerformancesBackStage":
        router.push({ name: "CSRSort" });
        break;
      case "CertificationsBackStage":
        router.push({ name: "CertificationSort" });
        break;
      case "SocialMediasBackStage":
        router.push({ name: "SocialMediaSort" });
        break;
      case "StewardshipPrinciplesBackStage":
        router.push({ name: "StewardshipPrincipleSort" });
        break;
    }
  } else {
    switch (item.tableEngName) {
      case "KeyVisualsBackStage":
        router.push({
          name: "BannerEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "KeyVisualCategoriesBackStage":
        router.push({
          name: "BannerCategoryEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "HomeContentsBackStage":
        router.push({ name: "HomeContentEdit" });
        break;
      case "ShareholdersBackStage":
        router.push({
          name: "ShareholderEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "FinancialQuarterliesBackStage":
        router.push({
          name: "FinancialQuarterlyEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "PerformanceEvaluationsBackStage":
        router.push({
          name: "PerformanceEvaluationEdit",
          params: {
            id: item.backStageId,
          },
        });

        break;
      case "ReportsBackStage":
        router.push({
          name: "ReportEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "FinancialAnnualsBackStage":
        router.push({
          name: "FinancialAnnualEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "InternalControlsBackStage":
        router.push({
          name: "InternalControlEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "StewardshipPrinciplesBackStage":
        router.push({
          name: "StewardshipPrincipleEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "CompanyRuleListsBackStage":
        router.push({
          name: "CompanyRuleEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "DirectorResolutionsBackStage":
        router.push({
          name: "DirectorResolutionEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "MonthlyOperatingIncomeStatementsBackStage":
        router.push({
          name: "MonthlyIncomeEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "InvestorCallsBackStage":
        router.push({
          name: "InvestorCallEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "CalendarsBackStage":
        router.push({
          name: "CalendarEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "CompanyFormsBackStage":
        router.push({
          name: "CompanyFormEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "SustainabilityPerformancesBackStage":
        router.push({
          name: "CSREdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "CertificationsBackStage":
        router.push({
          name: "CertificationEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "DividendsBackStage":
        router.push({
          name: "DividendEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "SocialMediasBackStage":
        router.push({
          name: "SocialMediaEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "SustainableDevelopsBackStage":
        router.push({
          name: "SustainableDevelopEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "UnitsContentBackStage":
        router.push({
          name: "WebContentEdit",
          params: {
            id: item.unitId,
            backendId: item.backStageId,
          },
        });
        break;
      case "UnitsBackStage":
        router.push({
          name: "SiteStructureEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
      case "ShareholderStructuresBackStage":
        router.push({
          name: "ShareStructureEdit",
        });
        break;
      case "ArchiveCenter":
        router.push({
          name: "ArchiveCenterEdit",
          params: {
            id: item.backStageId,
          },
        });
        break;
    }
  }
};

// multiple check -------
const multipleCheck = (event, item) => {};
</script>

<template>
  <LightBox name="warnLightBox" :lightShow="showLightBox">
    <template #sayTitle>{{ post_errorMessage }}</template>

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

  <LightBoxPure
    class="sample_lightBox"
    mainBoxWidth="700px"
    :lightShow="show_reviewLightbox"
    @close="reviewBoxClose()"
    @click.self="reviewBoxClose()"
  >
    <template #title></template>

    <template #default>
      <CalloutReview
        class="col-lg-12"
        :isReview="true"
        :reviewInfo="data_review"
      />

      <div class="reviewBox independent w-full mt-2rem">
        <div class="col-lg-12">
          <div class="RCBox">
            <span class="sTitle">內容審核</span>
            <div class="editRCBox" :class="{ errorType: error_review }">
              <label class="radio">
                <Field
                  type="radio"
                  name="reviewResult"
                  v-model="param_review.isSuccessReview"
                  value="02"
                />
                <b></b>
                {{ data_review.behaviorType === "03" ? "刪除" : "放行" }}
              </label>

              <label class="radio">
                <Field
                  type="radio"
                  name="reviewResult"
                  v-model="param_review.isSuccessReview"
                  value="03"
                />
                <b></b>
                駁回
              </label>
            </div>

            <p class="errorMessage" v-if="error_review">請選擇審核結果</p>
          </div>
        </div>
        <div class="col-lg-12">
          <span class="sTitle">備註</span>
          <label for="">
            <textarea class="" v-model="param_review.reviewrRemark"> </textarea>
          </label>
        </div>
      </div>

      <div class="btnBox editBtn">
        <button
          type="button"
          title="審核"
          class="btn green save"
          @click="reviewSubmit()"
        >
          <SvgImg name="upload" />
          審核
        </button>

        <button
          type="button"
          title="取消"
          class="btn grayLight"
          @click="reviewBoxClose()"
        >
          取消
        </button>
      </div>
    </template>
  </LightBoxPure>

  <div class="Card">
    <div class="searchBox">
      <div class="condition">
        <div class="selectBox">
          <span class="sTitle">單元名稱</span>
          <label>
            <!-- <select v-model="param_get.TableName" @change="unitChange($event)"> -->
            <select v-model="param_get.TableName" @change="refresh(true)">
              <option value="">全部</option>
              <option
                v-for="item in dropdown_reviewTableName"
                :key="item.text_ENG"
                :value="item.text_ENG"
              >
                {{ item.text_CN }}
              </option>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>

        <div class="selectBox">
          <span class="sTitle">動作</span>
          <label>
            <select v-model="param_get.BehaviorType" @change="refresh(true)">
              <option value="">全部</option>
              <option
                v-for="item in dropdown_behaviorType"
                :key="item.value"
                :value="item.value"
              >
                {{ item.text_CN }}
              </option>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>

        <div class="selectBox">
          <span class="sTitle">狀態</span>
          <label>
            <select v-model="param_get.ReviewStatus" @change="refresh(true)">
              <option value="">全部</option>
              <option
                v-for="item in dropdown_reviewStatus"
                :key="item.value"
                :value="item.value"
              >
                {{ item.text_CN }}
              </option>
            </select>
            <b><SvgImg name="rightArrow"></SvgImg></b>
          </label>
        </div>
      </div>

      <div class="btnBox" v-if="param_get.TableName">
        <router-link
          to=""
          title="批次通過"
          class="btn green"
          @click="pass('02')"
        >
          批次通過
        </router-link>

        <router-link
          to=""
          title="批次駁回"
          class="btn redLight"
          @click="pass('03')"
        >
          批次駁回
        </router-link>
      </div>
    </div>

    <div class="tableListBox">
      <table class="min_w_1000">
        <thead>
          <tr>
            <th class="tc" v-if="param_get.TableName">
              <div class="RCBox">
                <div class="box">
                  <label>
                    <input
                      type="checkbox"
                      @change="allSelect()"
                      v-model="allSelectBtn"
                    />
                    <b class="mc"></b>
                  </label>
                </div>
              </div>
            </th>
            <th class="time tc nw">申請日期</th>
            <th class="tc nw">{{ isReview ? "申請者" : "審核者" }}</th>
            <th class="tc nw">動作</th>
            <th class="min_w_100">單元</th>
            <th class="min_w_150">標題</th>
            <th class="nw">送審備註</th>
            <th class="tc nw">狀態</th>
            <th class="nw">審核備註</th>
            <th class="operationBlock one nw">操作</th>
          </tr>
        </thead>

        <tbody>
          <template v-for="item in data_get.infos">
            <tr>
              <td v-if="param_get.TableName">
                <div class="RCBox">
                  <div class="box">
                    <label>
                      <input
                        type="checkbox"
                        v-model="item.check"
                        @change="multipleCheck($event, item)"
                      />
                      <b class="mc"></b>
                    </label>
                  </div>
                </div>
              </td>

              <td class="tc">
                {{ dayjs(item?.submitReviewDate).format("YYYY/MM/DD") }}
              </td>
              <td class="tc">
                {{
                  isReview
                    ? emptyCheck(item.submitReviewMemberName)
                    : emptyCheck(item.reviewMemberName)
                }}
              </td>
              <td class="tc">
                <template v-if="item.behaviorType == '01'"
                  ><span class="type green">新增</span></template
                >
                <template v-else-if="item.behaviorType == '02'"
                  ><span class="type org">修改</span></template
                >
                <template v-else-if="item.behaviorType == '03'"
                  ><span class="type del">刪除</span></template
                >
                <p v-else class="">-</p>
              </td>
              <td class="max_w_150">{{ item.tableCnName }}</td>
              <td class="max_w_150">{{ item.title }}</td>
              <td class="">{{ emptyCheck(item.submitReviewRemark) }}</td>

              <td class="tc">
                <span
                  class="type"
                  :class="{
                    wait: item.reviewStatus === '01',
                    green:
                      item.reviewStatus === '02' || item.reviewStatus === '04',
                    del: item.reviewStatus === '03',
                  }"
                  >{{ item.reviewStatusName }}</span
                >
              </td>
              <td class="">{{ emptyCheck(item.reviewrRemark) }}</td>

              <td>
                <div class="btnBox" v-if="item.isLatest">
                  <!-- :to="{ name: 'Preview' }"
                  target="_blank" -->

                  <template
                    v-if="
                      item.reviewStatus === '01' ||
                      (isReview && item.reviewStatus === '03')
                    "
                  >
                    <a
                      href="javascript:;"
                      title="預覽"
                      class="btn yellow"
                      @click="preview_presetting(item)"
                      v-if="
                        item.tableEngName !== 'KeyVisualsBackStage' &&
                        item.tableEngName !== 'KeyVisualCategoriesBackStage' &&
                        item.reviewCategory !== 'Sort' &&
                        item.reviewCategory !== 'Link' &&
                        item.reviewCategory !== 'DropDown' &&
                        item.tableEngName !== 'ArchiveCenter'
                      "
                    >
                      <SvgImg name="search" />
                      預覽
                    </a>

                    <router-link
                      v-else-if="item.tableEngName === 'ArchiveCenter'"
                      title="預覽"
                      class="btn yellow"
                      :to="{
                        name: 'ArchiveCenterEdit',
                        params: { id: item.backStageId },
                      }"
                    >
                      <SvgImg name="search" />
                      預覽
                    </router-link>
                  </template>

                  <button
                    v-if="!isReview && item.reviewStatus === '03'"
                    title="編輯"
                    class="btn orgLight"
                    @click="goToEditPage(item)"
                  >
                    <SvgImg name="edit" />
                    編輯
                  </button>

                  <button
                    v-if="isReview && item.reviewStatus === '01'"
                    type="button"
                    title="審核"
                    class="btn grayLight"
                    @click="reviewBoxOpen(item)"
                  >
                    <SvgImg name="review" />
                    審核
                  </button>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>

      <p class="noData" v-if="!data_get?.infos?.length" />
    </div>

    <Pagination
      :currentPage="param_get.CurrentPage"
      :pageSize="param_get.PageSize"
      :totalCount="data_get.totalCount"
      :refresh="refresh"
      :isStopRefresh="true"
      @pageSizeChange="(pageSize) => pageParamChange('PageSize', pageSize)"
      @pageChange="(currentPage) => pageParamChange('CurrentPage', currentPage)"
    />
  </div>
</template>

<style lang="scss" scoped src="@/assets/style/searchBox.scss"></style>
<style lang="scss" scoped src="@/assets/style/edit.scss"></style>

<style lang="scss" scoped>
@use "@/assets/style/parameter.scss" as *;

.searchBox {
  gap: 1rem;
}

.independent {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  border: 0.25rem dashed var(--warnLight-600);
  border-radius: 1rem;
  box-shadow: var(--mainColorDeepOp0025ToWhiteOp0025);

  :deep(.sTitle) {
    margin-bottom: 0.75rem;
  }

  textarea {
    background: none !important;
  }

  .editRCBox {
    @include flex($jc: flex-start);
    gap: 20px 20px;

    &.errorType {
      label {
        color: $red;
        b {
          &::before {
            border: 2px solid $red;
            background: rgba($red, 0.025);
          }
        }
      }
    }

    label {
      position: relative;
      @include flex($jc: flex-start);
      cursor: pointer;
      &.radio {
        b {
          &:before,
          &:after {
            border-radius: 50%;
          }
        }
      }

      @include rwd767 {
        width: calc((100% - 20px) / 2);
      }

      input {
        position: absolute;
        opacity: 0;
        pointer-events: none;
        &:checked {
          & ~ b {
            &:after {
              opacity: 1;
            }
          }
        }
      }

      b {
        position: relative;
        @include flex;
        background-color: #fff;
        border-radius: 50%;
        margin-right: 0.5rem;

        &:before,
        &:after {
          content: "";
          display: flex;
        }

        &::before {
          width: 18px;
          height: 18px;
          border: 1px solid var(--mainColorGrayDDDToDeepLight);
        }

        &:after {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);

          width: 10px;
          height: 10px;

          background: var(--mainFunctionText);
          opacity: 0;
          transition: $trOp;
        }
      }
    }
  }
}
</style>
