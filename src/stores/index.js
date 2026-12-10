import { defineStore } from "pinia";
export const useBasicData = defineStore("useBasicData", {
  state: () => {
    return {
      titleParam: [
        {
          routeName: "Index",
          title: "首頁",
        },
        {
          routeName: "GroupAdd",
          title: "權限管理-群組管理",
        },
        {
          routeName: "GroupList",
          title: "權限管理-群組管理",
        },
        {
          routeName: "GroupEdit",
          title: "權限管理-群組管理",
        },
        {
          routeName: "DepartmentAdd",
          title: "權限管理-單位管理",
        },
        {
          routeName: "DepartmentList",
          title: "權限管理-單位管理",
        },
        {
          routeName: "DepartmentEdit",
          title: "權限管理-單位管理",
        },
        {
          routeName: "MemberList",
          title: "權限管理-帳號管理",
        },
        {
          routeName: "BannerAdd",
          title: "首頁主視覺管理",
        },
        {
          routeName: "BannerList",
          title: "首頁主視覺管理",
        },
        {
          routeName: "BannerEdit",
          title: "首頁主視覺管理",
        },
        {
          routeName: "BannerSort",
          title: "首頁主視覺管理",
        },
        {
          routeName: "BannerCategoryEdit",
          title: "首頁主視覺分類管理",
        },
        {
          routeName: "SiteStructure",
          title: "網站架構管理",
        },
        {
          routeName: "SiteStructureList",
          title: "網站架構管理",
        },
        {
          routeName: "SiteStructureAdd",
          title: "網站架構管理",
        },
        {
          routeName: "SiteStructureEdit",
          title: "網站架構管理",
        },
        {
          routeName: "SiteStructureSort",
          title: "網站架構管理",
        },
        {
          routeName: "WebContentList",
          title: "網站內容管理",
        },
        {
          routeName: "WebContentEdit",
          title: "網站內容管理",
        },
        {
          routeName: "WebContentEdit",
          title: "網站內容管理",
        },
        {
          routeName: "SeoMangeEdit",
          title: "共用SEO管理",
        },
        {
          routeName: "ReviewSet",
          title: "送審管理",
        },
        {
          routeName: "ReviewSetNewsEdit",
          title: "審核管理-最新消息",
        },
        {
          routeName: "TestUp",
          title: "測試上傳",
        },
        {
          routeName: "ShareholderList",
          title: "股東會資訊",
        },
        {
          routeName: "ShareholderAdd",
          title: "股東會資訊",
        },
        {
          routeName: "ShareholderEdit",
          title: "股東會資訊",
        },
        {
          routeName: "ShareStructureList",
          title: "股東結構",
        },
        {
          routeName: "ShareStructureAdd",
          title: "股東結構",
        },
        {
          routeName: "ShareStructureEdit",
          title: "股東結構",
        },
        {
          routeName: "FinancialQuarterlyList",
          title: "法定財務揭露季報",
        },
        {
          routeName: "FinancialQuarterlyAdd",
          title: "法定財務揭露季報",
        },
        {
          routeName: "FinancialQuarterlyEdit",
          title: "法定財務揭露季報",
        },
        {
          routeName: "FinancialQuarterlySort",
          title: "法定財務揭露季報",
        },
        {
          routeName: "PerformanceEvaluationList",
          title: "董事會績效評估",
        },
        {
          routeName: "PerformanceEvaluationAdd",
          title: "董事會績效評估",
        },
        {
          routeName: "PerformanceEvaluationEdit",
          title: "董事會績效評估",
        },
        {
          routeName: "ReportList",
          title: "報告書下載",
        },
        {
          routeName: "ReportAdd",
          title: "報告書下載",
        },
        {
          routeName: "ReportEdit",
          title: "報告書下載",
        },
        // {
        //   routeName: "ESGList",
        //   title: "永續報告書",
        // },
        // {
        //   routeName: "ESGAdd",
        //   title: "永續報告書",
        // },
        // {
        //   routeName: "ESGEdit",
        //   title: "永續報告書",
        // },
        // {
        //   routeName: "TCFDList",
        //   title: "TCFD報告書",
        // },
        // {
        //   routeName: "TCFDAdd",
        //   title: "TCFD報告書",
        // },
        // {
        //   routeName: "TCFDEdit",
        //   title: "TCFD報告書",
        // },
        {
          routeName: "FinancialAnnualList",
          title: "年報",
        },
        {
          routeName: "FinancialAnnualAdd",
          title: "年報",
        },
        {
          routeName: "FinancialAnnualEdit",
          title: "年報",
        },
        {
          routeName: "InternalControlList",
          title: "內部控制制度聲明書",
        },
        {
          routeName: "InternalControlAdd",
          title: "內部控制制度聲明書",
        },
        {
          routeName: "InternalControlEdit",
          title: "內部控制制度聲明書",
        },
        {
          routeName: "DirectorAndAccountantList",
          title: "獨立董事與稽核主管及會計師之溝通情形",
        },
        {
          routeName: "DirectorAndAccountantAdd",
          title: "獨立董事與稽核主管及會計師之溝通情形",
        },
        {
          routeName: "DirectorAndAccountantEdit",
          title: "獨立董事與稽核主管及會計師之溝通情形",
        },
        {
          routeName: "StewardshipPrincipleList",
          title: "機構投資人盡職治理守則遵循揭露專區",
        },
        {
          routeName: "StewardshipPrincipleAdd",
          title: "機構投資人盡職治理守則遵循揭露專區",
        },
        {
          routeName: "StewardshipPrincipleEdit",
          title: "機構投資人盡職治理守則遵循揭露專區",
        },
        {
          routeName: "StewardshipPrincipleSort",
          title: "機構投資人盡職治理守則遵循揭露專區",
        },
        {
          routeName: "StewardshipPrincipleLink",
          title: "機構投資人盡職治理守則遵循揭露專區",
        },
        {
          routeName: "CompanyRuleList",
          title: "內部重要政策規章",
        },
        {
          routeName: "CompanyRuleAdd",
          title: "內部重要政策規章",
        },
        {
          routeName: "CompanyRuleEdit",
          title: "內部重要政策規章",
        },
        {
          routeName: "CompanyRuleTypeList",
          title: "內部重要政策規章",
        },
        {
          routeName: "CompanyRuleTypeAdd",
          title: "內部重要政策規章",
        },
        {
          routeName: "CompanyRuleTypeEdit",
          title: "內部重要政策規章",
        },
        {
          routeName: "CompanyRuleSort",
          title: "內部重要政策規章",
        },
        {
          routeName: "GenderDiversityInBoardList",
          title: "董事多元化政策落實情形",
        },
        {
          routeName: "GenderDiversityInBoardAdd",
          title: "董事多元化政策落實情形",
        },
        {
          routeName: "GenderDiversityInBoardEdit",
          title: "董事多元化政策落實情形",
        },
        {
          routeName: "DirectorResolutionList",
          title: "董事會重要決議事項",
        },
        {
          routeName: "DirectorResolutionAdd",
          title: "董事會重要決議事項",
        },
        {
          routeName: "DirectorResolutionEdit",
          title: "董事會重要決議事項",
        },
        {
          routeName: "MonthlyIncomeList",
          title: "每月營業收益",
        },
        {
          routeName: "MonthlyIncomeAdd",
          title: "每月營業收益",
        },
        {
          routeName: "MonthlyIncomeEdit",
          title: "每月營業收益",
        },
        {
          routeName: "InvestorCallList",
          title: "法說會資訊",
        },
        {
          routeName: "InvestorCallAdd",
          title: "法說會資訊",
        },
        {
          routeName: "InvestorCallEdit",
          title: "法說會資訊",
        },
        {
          routeName: "CalendarList",
          title: "投資人活動",
        },
        {
          routeName: "CalendarAdd",
          title: "投資人活動",
        },
        {
          routeName: "CalendarEdit",
          title: "投資人活動",
        },
        {
          routeName: "CompanyFormList",
          title: "相關法規及申請表下載",
        },
        {
          routeName: "CompanyFormAdd",
          title: "相關法規及申請表下載",
        },
        {
          routeName: "CompanyFormEdit",
          title: "相關法規及申請表下載",
        },
        {
          routeName: "CompanyFormSort",
          title: "相關法規及申請表下載",
        },
        {
          routeName: "CompanyFormTypeList",
          title: "相關法規及申請表下載",
        },
        {
          routeName: "CompanyFormTypeAdd",
          title: "相關法規及申請表下載",
        },
        {
          routeName: "CompanyFormTypeEdit",
          title: "相關法規及申請表下載",
        },
        {
          routeName: "CSRList",
          title: "永續績效成果",
        },
        {
          routeName: "CSRAdd",
          title: "永續績效成果",
        },
        {
          routeName: "CSREdit",
          title: "永續績效成果",
        },
        {
          routeName: "CSRSort",
          title: "永續績效成果",
        },
        {
          routeName: "CSRTypeList",
          title: "永續績效成果分類",
        },
        {
          routeName: "CSRTypeAdd",
          title: "永續績效成果分類",
        },
        {
          routeName: "CSRTypeEdit",
          title: "永續績效成果分類",
        },
        {
          routeName: "PressReleaseList",
          title: "新聞稿",
        },
        {
          routeName: "PressReleaseAdd",
          title: "新聞稿",
        },
        {
          routeName: "PressReleaseEdit",
          title: "新聞稿",
        },
        {
          routeName: "CertificationList",
          title: "標準認證",
        },
        {
          routeName: "CertificationSort",
          title: "標準認證",
        },
        {
          routeName: "CertificationAdd",
          title: "標準認證",
        },
        {
          routeName: "CertificationEdit",
          title: "標準認證",
        },
        {
          routeName: "DividendList",
          title: "股利資訊",
        },
        {
          routeName: "DividendAdd",
          title: "股利資訊",
        },
        {
          routeName: "DividendEdit",
          title: "股利資訊",
        },
        {
          routeName: "DividendLink",
          title: "股利資訊",
        },
        {
          routeName: "SocialMediaList",
          title: "社群媒體暨影音",
        },
        {
          routeName: "SocialMediaAdd",
          title: "社群媒體暨影音",
        },
        {
          routeName: "SocialMediaEdit",
          title: "社群媒體暨影音",
        },
        {
          routeName: "SocialMediaSort",
          title: "社群媒體暨影音",
        },
        {
          routeName: "HomeContentEdit",
          title: "首頁內容管理",
        },
        {
          routeName: "SustainableDevelopList",
          title: "永續執行成效",
        },
        {
          routeName: "SustainableDevelopAdd",
          title: "永續執行成效",
        },
        {
          routeName: "SustainableDevelopEdit",
          title: "永續執行成效",
        },
        {
          routeName: "ArchiveCenterList",
          title: "媒體資料庫",
        },
        {
          routeName: "ArchiveCenterAdd",
          title: "媒體資料庫",
        },
        {
          routeName: "ArchiveCenterEdit",
          title: "媒體資料庫",
        },
        {
          routeName: "BehaviorList",
          title: "行為紀錄",
        },
        {
          routeName: "Behavior",
          title: "行為紀錄",
        },
        {
          routeName: "ErrorPage",
          title: "40X 代碼區塊",
        },
      ],
    };
  },
});
