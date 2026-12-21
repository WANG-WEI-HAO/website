/**
 * 網站預設內容（Fallback & 初始種子資料）
 * 當 Firestore 尚未設定或離線時，前台與後台會自動載入此份資料。
 */
export const DEFAULT_SITE_CONTENT = {
  theme: {
    preset: "warm-edu",
    primaryColor: "#1f6b63",
    accentColor: "#c75b39",
    pageBgColor: "#faf8f4",
    tintBgColor: "#eef5f3",
    radiusStyle: "rounded",
    bannerHeight: 440,
    bannerScrim: "medium"
  },
  mediaLibrary: {
    driveFolderUrl: "https://drive.google.com/drive/folders/1vRrVfX6aLUnfnOXZe42u6V20dBMgic_E",
    items: [
      {
        id: "avatar-no-glasses",
        label: "首頁大頭貼（無眼鏡・實拍對齊）",
        role: "avatar",
        url: "https://drive.google.com/file/d/1alVrY2pJkqFVx8aPC7c8yZm_bBRGt2g7/view",
        fallbackUrl: "assets/avatar.jpg"
      },
      {
        id: "philosophy-no-glasses",
        label: "教學理念橫幅（無眼鏡・展開背景）",
        role: "banner",
        url: "https://drive.google.com/file/d/1iXXDGvRR5vV-zQJAb7cdkPr-a54Tm7j8/view",
        fallbackUrl: "assets/philosophy.jpg"
      },
      {
        id: "avatar-glasses",
        label: "首頁大頭貼（有眼鏡・備用版）",
        role: "avatar",
        url: "https://drive.google.com/file/d/103WdUDyFmRk7yIiwpdByuFo16EO7ecCI/view",
        fallbackUrl: "assets/avatar-glasses.jpg"
      },
      {
        id: "philosophy-glasses",
        label: "教學理念橫幅（有眼鏡・展開背景）",
        role: "banner",
        url: "https://drive.google.com/file/d/114aqS4nshsfNysyUeJtOx-8c2WY7cmFB/view",
        fallbackUrl: "assets/philosophy-glasses.jpg"
      },
      {
        id: "story-banner",
        label: "關於我插畫（興趣變專業）",
        role: "story",
        url: "https://drive.google.com/file/d/1Nh0K66-Se9blP4yWwBI4CX-GEJqhlikD/view",
        fallbackUrl: "assets/story-banner.jpg"
      }
    ]
  },
  hero: {
    kicker: "Wei-Hao Wang · AI Automation · IT Education · Media",
    title: "王煒豪｜AI 自動化開發 × 資訊科技教育者",
    lead: "把興趣變成專業，用科技把想法落地。",
    description:
      "橫跨 AI 自動化系統開發、影像拍攝與 Adobe Premiere 剪輯接案，以及資訊科技教學與互動教材設計——以「教學＋接案雙軌」實戰經驗，打造真正解決問題的數位工具與學習體驗。",
    primaryCtaText: "瀏覽線上作品網站",
    secondaryCtaText: "合作與專案諮詢",
    avatarUrl: "assets/avatar.jpg",
    portraitName: "王煒豪 Wei-Hao Wang",
    portraitRole: "跨領域實作 × 自動化",
    socialLinks: [
      {
        platform: "github",
        label: "GitHub",
        url: "https://github.com/WANG-WEI-HAO",
        style: "brand"
      },
      {
        platform: "email",
        label: "Email 聯絡",
        url: "mailto:1999wangweihao@gmail.com",
        style: "brand"
      }
    ]
  },
  about: {
    label: "About Me",
    title: "從「喜歡」出發，一路做到「專業」",
    subtitle:
      "我相信「真正的喜歡」是最持久的動力。從大學就讀資訊工程系開始，我習慣把生活中的每一項興趣都磨練到能創造價值——無論是接案交付還是走進教室。",
    bannerUrl: "assets/story-banner.jpg",
    items: [
      {
        title: "從影像興趣到拍攝剪輯與實務接案",
        description:
          "出於對說故事與畫面表達的熱情，自學並精進影片拍攝構圖、分鏡規劃與 Adobe Premiere 剪輯技巧，進而累積實際接案經驗。這段歷程讓我更懂得運用視覺敘事，把抽象的概念變得具體又好懂。"
      },
      {
        title: "從社團熱愛到課堂引導與陪伴",
        description:
          "大學時期於「咖啡魔術社」歷任副社長與社長，並走入新竹縣松林國小擔任魔術社指導老師。在備課與帶領孩子登台發表的過程中，體會到如何透過互動抓住注意力，建立有成就感的學習氛圍。"
      },
      {
        title: "從工具探索到 AI × 自動化系統開發",
        description:
          "結合資訊工程底蘊與現代 AI 協作開發流程，把繁瑣的整理與行政作業交給自動化工具處理，打造能實際上線運作的網站、CMS 與工作流系統。"
      }
    ]
  },
  expertise: {
    label: "Core Expertise",
    title: "跨域專長與實戰領域",
    subtitle: "結合「跨領域實作與自動化」及「教學＋接案雙軌」經驗，把工程技術轉化為實際上線的系統與好懂的學習體驗。",
    items: [
      {
        code: "01 / AI & AUTOMATION",
        title: "AI 與自動化開發",
        description:
          "擅長運用 Python、網頁與雲端自動化工具搭配 AI 協作流程，將繁瑣流程化繁為簡（如多語系自動發文、CMS 管理系統與活動報名自動通知），並實際交付於社群與商業專案。"
      },
      {
        code: "02 / VIDEO & STORYTELLING",
        title: "影像拍攝與剪輯實戰",
        description:
          "擁有從企劃拍攝到 Adobe Premiere 後製剪輯的完整接案經驗，將影音說故事的技巧融入品牌形象、數位教材設計與專案成果呈現。"
      },
      {
        code: "03 / GAMIFIED LEARNING",
        title: "互動教材與遊戲化教學",
        description:
          "結合資訊科技教學與遊戲化任務設計，獨立打造《王老師資訊科技園區》3D 互動學習情境，引導學生透過探索與實作培養解決問題的能力。"
      }
    ]
  },
  projects: [
    {
      id: "hao-it-edu",
      title: "《王老師資訊科技園區》3D 互動教學遊戲",
      category: "edu",
      tag: "教學與學習",
      host: "hao-it-edu.web.app",
      url: "https://hao-it-edu.web.app",
      linkText: "造訪網站 ↗",
      description:
        "結合 108 課綱與生活化資訊任務打造的線上 3D 學習園區，包含探索關卡、16 項成就激勵與即時互動體驗，讓學生在玩樂中養成邏輯思考與解決問題的能力。"
    },
    {
      id: "focustube-live",
      title: "FocusTube 專注學習影音平台",
      category: "edu",
      tag: "教學與學習",
      host: "focustube-live.web.app",
      url: "https://focustube-live.web.app",
      linkText: "造訪網站 ↗",
      description:
        "為學生與自學者設計的專注影音學習環境，減少演算法推薦與社群干擾，讓線上課程與教學影片觀看更有效率。"
    },
    {
      id: "fycd-tc",
      title: "發一崇德台中道場資訊網",
      category: "community",
      tag: "社群與資訊網",
      host: "fycd-tc.web.app",
      url: "https://fycd-tc.web.app",
      linkText: "造訪網站 ↗",
      description:
        "整合台中道場最新訊息、活動資訊與自建 CMS 後台（fycd-tc-cms）的資訊入口網站，支援 PWA 快速開啟與行動裝置友善瀏覽體驗。"
    },
    {
      id: "jigong-news",
      title: "濟公報每日推播網站與多通路自動發文系統",
      category: "community automation",
      tag: "社群 × 自動化",
      host: "jigong-news-live.web.app",
      url: "https://jigong-news-live.web.app",
      linkText: "造訪網站 ↗",
      description:
        "建置支援 7 種語言的每日推播網站與後台管理工具，整合 LINE、Facebook 與 Threads 自動發文排程，大幅提升資訊傳遞效率。"
    },
    {
      id: "fycd-tc-shop-ic",
      title: "FYCD TC Shop IC 服務平台",
      category: "community automation",
      tag: "社群 × 系統",
      host: "fycd-tc-shop-ic.web.app",
      url: "https://fycd-tc-shop-ic.web.app",
      linkText: "造訪網站 ↗",
      description:
        "為團體與活動打造的線上服務與資訊整合平台，結合雲端表單與後台流程，讓日常登記與查詢更清晰省力。"
    },
    {
      id: "anxin-reno",
      title: "統包安心裝",
      category: "community",
      tag: "服務網站",
      host: "anxin-reno.web.app",
      url: "https://anxin-reno.web.app",
      linkText: "造訪網站 ↗",
      description:
        "協助統包工程實務需求打造的服務與資訊整合網站，呈現清晰工程項目與便利的聯繫動線。"
    },
    {
      id: "gas-automation",
      title: "非營利活動報名與行政自動化流程",
      category: "automation",
      tag: "行政減量",
      host: "Google Apps Script",
      url: "https://github.com/WANG-WEI-HAO",
      linkText: "查看 GitHub ↗",
      description:
        "運用雲端自動化工具串接線上報名表單、座位自動安排與通知信件寄送，大幅減輕活動籌辦的人力負擔。"
    }
  ],
  credentials: {
    experiences: [
      {
        title: "國立臺中教育大學｜教育資訊與測驗統計研究所",
        subtitle: "碩士班（主修教育資訊與學習分析）"
      },
      {
        title: "國立臺中教育大學｜中等學校教育學程",
        subtitle: "資訊科技專長師資培育"
      },
      {
        title: "國立勤益科技大學｜資訊工程系 學士",
        subtitle: "曾任研究室義工、「機器人控制與感測」課程小老師、電腦檢修社成員與圖書館資訊系統組工讀"
      },
      {
        title: "跨齡教學與偏鄉教育服務",
        subtitle: "曾任新竹縣松林國小魔術社指導老師、Minecraft 資訊培育班助教，並多次投入偏鄉品格教育營隊（山崎國小、南投縣仁愛國小）與大樹學養班教學"
      }
    ],
    certifications: [
      {
        name: "Google Gemini Certified Faculty",
        detail: "（Google AI 教育認證教師）"
      },
      {
        name: "NVIDIA 深度學習基礎理論與實踐能力認證",
        detail: "（2025）"
      },
      {
        name: "Python Language Today",
        detail: "程式設計認證"
      },
      {
        name: "中華民國技術士證",
        detail: "｜網頁設計丙級、電腦硬體裝修丙級"
      },
      {
        name: "IC3 國際資訊素養認證",
        detail: "（Living Online）"
      }
    ]
  },
  philosophy: {
    title: "教學理念",
    body: "我相信「喜歡」是最好的老師。從魔術社走進國小教室、從自學剪輯走到實際接案，再到投入 AI 與自動化開發，我期許自己成為學生的引路人——尊重每一份好奇心，陪孩子把喜歡的事一步步做成帶得走的專業能力與自信。",
    ctaText: "預約課程或合作諮詢",
    imageUrl: "assets/philosophy.jpg"
  },
  contact: {
    title: "聯絡與合作方式",
    subtitle: "歡迎系統與網站開發接案、AI 自動化工作流建置、影像剪輯合作，或資訊科技課程與工作坊邀約。",
    email: "1999wangweihao@gmail.com",
    githubUrl: "https://github.com/WANG-WEI-HAO",
    topics: [
      "AI 自動化工作流、網站與 CMS 系統開發建置",
      "資訊科技課程設計、教師研習與自動化工作坊",
      "影像拍攝企劃與 Adobe Premiere 剪輯接案"
    ]
  }
};
