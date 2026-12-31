/**
 * 網站預設內容（Fallback & 初始種子資料）
 * 當 Firestore 尚未設定或離線時，前台與後台會自動載入此份資料。
 */
export const DEFAULT_SITE_CONTENT = {
  sectionOrder: [
    "hero-section",
    "about",
    "expertise",
    "projects",
    "trust-section",
    "credentials",
    "philosophy-section",
    "cooperation-section",
    "contact"
  ],
  hiddenSections: {},
  hiddenSubBlocks: {},
  customBlocks: [],
  qrCard: {
    url: "https://weihao-wang.web.app",
    phone: "",
    lineId: "",
    fgColor: "#1f6b63",
    fgColor2: "#c75b39",
    useGradient: true,
    gradientType: "linear",
    bgColor: "#ffffff",
    bodyStyle: "rounded",
    eyeFrameStyle: "rounded",
    eyeBallStyle: "circle",
    logoMode: "brand",
    customLogoUrl: ""
  },
  theme: {
    preset: "warm-edu",
    primaryColor: "#1f6b63",
    accentColor: "#c75b39",
    pageBgColor: "#faf8f4",
    tintBgColor: "#eef5f3",
    radiusStyle: "rounded",
    bannerHeight: 440,
    bannerScrim: "medium",
    loader: {
      enabled: true,
      style: "orbit",
      bgMode: "brand-dark",
      title: "王煒豪 Wei-Hao Wang",
      subtitle: "把興趣變成專業 · AI × 資訊科技",
      duration: "normal",
      showLogo: true
    }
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
        id: "cover-banner",
        label: "首頁科技感漸層封面（無人物・乾淨版）",
        role: "cover",
        url: "assets/cover-banner.jpg",
        fallbackUrl: "assets/cover-banner.jpg"
      },
      {
        id: "avatar-art",
        label: "首頁大頭貼（油畫質感西裝照）",
        role: "avatar",
        url: "https://drive.google.com/file/d/1kmYmygY9sTO9XB5fjtUqRphCmtZrjq1_/view",
        fallbackUrl: "assets/avatar.jpg"
      },
      {
        id: "pwa-chibi-logo",
        label: "Q 版橘色 Logo（App 圖示與 LINE 分享縮圖）",
        role: "logo",
        url: "assets/icon-512.png",
        fallbackUrl: "assets/icon-512.png"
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
      "橫跨 AI 自動化系統開發、Adobe Premiere 影像剪輯接案，以及資訊科技教學與互動教材設計——以「教學＋接案雙軌」實戰經驗，打造真正解決問題的數位工具與學習體驗。",
    primaryCtaText: "瀏覽線上作品網站",
    secondaryCtaText: "合作與專案諮詢",
    services: [
      "🌐 官網與專屬 CMS 建置",
      "⚡ AI 與行政自動化",
      "🎬 Adobe Premiere 影像剪輯",
      "🎓 課程與工作坊邀約"
    ],
    avatarUrl: "assets/avatar.jpg",
    coverUrl: "assets/cover-banner.jpg",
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
    label: "Services & Expertise",
    title: "我能為您提供的服務與專業",
    subtitle: "無論您是需要「免寫程式就能自己改內容的官網」、「省下重複人工的自動化流程」、「活動影音剪輯」或「AI／資訊科技教學」，都能直接對接合作。",
    items: [
      {
        code: "01 / WEB & AUTOMATION",
        title: "客製網站開發與 AI 行政自動化",
        description:
          "提供個人／品牌官網＋視覺化 CMS 後台建置、Google Apps Script 報名與通知自動化、多語系排程發文系統，幫您省下每日重複人工並自主維護內容。"
      },
      {
        code: "02 / VIDEO & STORYTELLING",
        title: "Adobe Premiere 影像後製剪輯",
        description:
          "由您提供拍攝好的影音素材，承接活動精華、品牌短片、課程剪輯、調色與字幕後製，用流暢的節奏與視覺敘事讓作品更有感染力。"
      },
      {
        code: "03 / EDUCATION & WORKSHOPS",
        title: "資訊科技教學、社團營隊與工作坊",
        description:
          "提供 108 課綱遊戲化教學設計、AI 協作與自動化實作工作坊、社團與營隊課程帶領，結合《王老師資訊科技園區》互動情境讓學員做中學。"
      }
    ]
  },
  projects: [
    {
      id: "personal-brand-demo",
      title: "個人品牌官網與視覺化 CMS 互動體驗版",
      category: "community automation",
      tag: "官網 × CMS 體驗",
      host: "wang-wei-hao.github.io/personal-brand",
      url: "https://wang-wei-hao.github.io/personal-brand/",
      linkText: "線上試玩 ↗",
      impact: "開放試玩｜免登入編輯、一鍵切換空白與模擬資料、含 3D 名片與分析",
      archFlow: "視覺化 CMS 沙盒 → 3D 互動名片 → 本機即時預覽 / Firebase 上線",
      description:
        "專為客戶展示打造的個人品牌官網＋視覺化 CMS 沙盒體驗站，免登入即可直接編輯版面、一鍵切換空白範本與模擬示範資料，並完整體驗 3D 互動數位名片與網站分析儀表板。"
    },
    {
      id: "enterprise-cms-demo",
      title: "企業官網與視覺化 CMS 互動體驗版",
      category: "community automation",
      tag: "企業官網 × CMS",
      host: "wang-wei-hao.github.io/enterprise-cms-demo",
      url: "https://wang-wei-hao.github.io/enterprise-cms-demo/",
      linkText: "線上試玩 ↗",
      impact: "開放試玩｜6 套企業色系自由換色、畫布直接打字編輯與數據分析沙盒",
      archFlow: "主題配色引擎 → 所見即所得畫布編輯 → 跨分頁即時同步預覽",
      description:
        "免登入即可體驗的企業級形象官網與視覺化 CMS 沙盒，支援 6 套企業色系與自由選色諧和配色、畫布直接點選打字編輯、滿版橫幅輪播與不重複裝置數據分析。"
    },
    {
      id: "cutflow-studio",
      title: "CutFlow Studio 雙模式線上影片剪輯軟體",
      category: "automation edu",
      tag: "影音剪輯 × PWA",
      host: "cutflow-studio-app.web.app",
      url: "https://cutflow-studio-app.web.app",
      linkText: "立即體驗 ↗",
      impact: "已上線維運｜簡單／專業雙介面切換，支援跨剪輯軟體專案檔雙向匯入匯出",
      archFlow: "瀏覽器端多軌剪輯 → 關鍵影格與調色效果庫 → 跨軟體專案轉換與匯出",
      description:
        "免安裝、打開瀏覽器即可剪輯的雙模式 PWA 影片剪輯軟體，支援「簡單模式」與「專業模式」自由切換，內建關鍵影格、轉場調色、螢幕錄製、硬體效能自適應與跨軟體專案檔匯入匯出（Premiere / DaVinci / Final Cut / 剪映）。"
    },
    {
      id: "jigong-news",
      title: "濟公報每日推播網站與多通路自動發文系統",
      category: "community automation",
      tag: "社群 × 自動化",
      host: "jigong-news-live.web.app",
      url: "https://jigong-news-live.web.app",
      linkText: "造訪網站 ↗",
      impact: "已上線維運｜每日自動跨 3 大社群發佈、支援 7 種語言",
      archFlow: "後台編輯 → Firebase 排程 → LINE / FB / Threads 自動同步",
      description:
        "建置支援 7 種語言的每日推播網站與後台管理工具，將原本每天需人工複製貼上的排版與轉發作業自動化，大幅提升資訊觸及效率。"
    },
    {
      id: "fycd-tc",
      title: "發一崇德台中道場資訊網",
      category: "community",
      tag: "社群與資訊網",
      host: "fycd-tc.web.app",
      url: "https://fycd-tc.web.app",
      linkText: "造訪網站 ↗",
      impact: "已上線維運｜搭配自建視覺化 CMS 與 PWA 快速開啟",
      archFlow: "視覺化 CMS（fycd-tc-cms）→ Firestore 同步 → 前台即時渲染",
      description:
        "整合台中道場最新訊息、活動資訊與自建視覺化 CMS 後台，讓非技術人員也能輕鬆更新公告與頁面，並支援手機主畫面安裝。"
    },
    {
      id: "hao-it-edu",
      title: "《王老師資訊科技園區》3D 互動教學遊戲",
      category: "edu",
      tag: "教學與學習",
      host: "hao-it-edu.web.app",
      url: "https://hao-it-edu.web.app",
      linkText: "造訪網站 ↗",
      impact: "已上線維運｜內建 16 項學習成就與即時線上互動",
      archFlow: "WebGL 3D 場景 → 任務成就系統 → 即時互動課堂體驗",
      description:
        "將生活化資訊任務融入瀏覽器端 3D 學習園區，透過探索關卡與即時互動機制，讓學生在實作與挑戰中養成邏輯思考能力。"
    },
    {
      id: "gas-automation",
      title: "非營利活動報名與行政自動化流程",
      category: "automation",
      tag: "行政減量",
      host: "Google Apps Script",
      url: "https://github.com/WANG-WEI-HAO",
      linkText: "查看 GitHub ↗",
      impact: "實務導入｜將繁瑣人工核對與寄信流程自動化",
      archFlow: "線上報名表單 → GAS 智慧配位引擎 → 自動寄發通知信",
      description:
        "運用雲端自動化工具串接線上報名表單、座位自動安排與通知信件寄送，解決活動籌辦重複核對與漏寄通知的痛點。"
    },
    {
      id: "focustube-live",
      title: "FocusTube 專注學習影音平台",
      category: "edu",
      tag: "教學與學習",
      host: "focustube-live.web.app",
      url: "https://focustube-live.web.app",
      linkText: "造訪網站 ↗",
      impact: "已上線維運｜排除演算法干擾的純淨學習播放器",
      archFlow: "",
      description:
        "為學生與自學者設計的專注影音學習環境，減少演算法推薦與社群干擾，讓線上課程與教學影片觀看更有效率。"
    },
    {
      id: "anxin-reno",
      title: "統包安心裝",
      category: "community",
      tag: "服務網站",
      host: "anxin-reno.web.app",
      url: "https://anxin-reno.web.app",
      linkText: "造訪網站 ↗",
      impact: "已上線維運｜統包工程服務介紹與線上諮詢入口",
      archFlow: "",
      description:
        "協助統包工程實務需求打造的服務與資訊整合網站，呈現清晰工程項目與便利的聯繫動線。"
    },
    {
      id: "fycd-tc-shop-ic",
      title: "FYCD TC Shop IC 服務平台",
      category: "community automation",
      tag: "社群 × 系統",
      host: "fycd-tc-shop-ic.web.app",
      url: "https://fycd-tc-shop-ic.web.app",
      linkText: "造訪網站 ↗",
      impact: "階段性成果｜整合雲端登記與日常查詢流程",
      archFlow: "",
      description:
        "為團體與活動打造的線上服務與資訊整合平台，結合雲端表單與後台流程，讓日常登記與查詢更清晰省力。"
    }
  ],
  videos: [
    {
      id: "showreel-1",
      title: "Adobe Premiere 影像剪輯作品精選",
      category: "活動紀錄／形象剪輯",
      duration: "請於 CMS 貼上 MP4 或雲端影片連結",
      url: "",
      description: "擅長活動精華、品牌短片與課程亮點的 Premiere 節奏剪輯、調色與字幕後製，將既有素材化為有溫度的影像作品。"
    },
    {
      id: "showreel-2",
      title: "教學示範與數位專題短片",
      category: "教學影片／數位教材",
      duration: "請於 CMS 貼上 YouTube 或雲端影片連結",
      url: "",
      description: "結合螢幕操作錄製、重點圖卡與節奏剪輯，把複雜的程式與 AI 操作步驟濃縮成學生一看就懂的精華短片。"
    }
  ],
  socialProof: {
    label: "Trust & Collaborations",
    title: "合作足跡與夥伴回饋",
    subtitle: "橫跨校園社團、偏鄉營隊、非營利組織與網頁系統開發的合作實踐。",
    partners: [
      "新竹縣松林國小",
      "發一崇德台中道場",
      "山崎國小品格營",
      "南投縣仁愛國小",
      "大樹學養班",
      "統包安心裝"
    ],
    testimonials: [
      {
        quote: "將原本需要人工重複整理的每日推播與活動報名流程全面自動化後，團隊每天省下大量行政時間，訊息發佈也更準時一致。",
        author: "非營利組織資訊窗口",
        context: "自動化系統與多通路推播建置"
      },
      {
        quote: "煒豪老師擅長用魔術互動與生活化的情境帶動孩子，備課細心又有耐心，讓學生從好奇一步步建立動手嘗試的自信。",
        author: "合作學校社團指導窗口",
        context: "國小社團與跨齡營隊教學"
      },
      {
        quote: "網站版面乾淨好懂，後台 CMS 也能讓我們自己隨時更新公告與圖片，不用每次小修改都重新找工程師。",
        author: "服務網站委託業主",
        context: "形象網站與自建 CMS 交付"
      }
    ]
  },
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
    title: "教學與實作理念",
    body: "我相信「喜歡」是最好的老師。從魔術社走進國小教室、從自學剪輯走到實際接案，再到投入 AI 與自動化開發，我期許自己成為學生的引路人——尊重每一份好奇心，陪孩子把喜歡的事一步步做成帶得走的專業能力與自信。",
    ctaText: "預約課程或合作諮詢",
    imageUrl: "assets/philosophy.jpg"
  },
  cooperation: {
    label: "Process & FAQ",
    title: "合作流程與常見問題",
    subtitle: "清楚透明的合作節奏，讓網站開發、自動化建置、影像剪輯與講座邀約都能快速對齊。",
    steps: [
      {
        step: "01",
        title: "需求訪談",
        description: "釐清使用情境、目標對象、預算範圍與期望上線時間。"
      },
      {
        step: "02",
        title: "架構提案與報價",
        description: "提供頁面規劃／自動化流程圖與明確時程報價，雙方確認後啟動。"
      },
      {
        step: "03",
        title: "開發剪輯與測試",
        description: "分階段提供線上預覽網址或初剪版本，即時微調細節與手機版體驗。"
      },
      {
        step: "04",
        title: "交付上線與教學",
        description: "部署至專屬網址並附上 CMS 操作教學，讓你後續能自行輕鬆維護。"
      }
    ],
    faqs: [
      {
        q: "客製網站或自動化系統怎麼計費？上線後會有額外月費嗎？",
        a: "依功能範圍提供一次性的明確報價（無隱藏費用）。網站與自動化工具多建置在 Google 與 Firebase 等雲端免費額度內，一般個人或中小型單位幾乎零月費；若有購買專屬網域或高流量需求，再依實際成本另計。"
      },
      {
        q: "我不會寫程式、目前也只有模糊想法，也能開始合作嗎？",
        a: "完全可以！只要告訴我「想解決什麼麻煩」或「想展示什麼內容」，我會協助整理成頁面架構與流程圖。交付時也會附上視覺化 CMS 後台與教學，之後只要會打字、貼連結，就能自己換圖、改文與更新作品。"
      },
      {
        q: "網站或自動化系統大概需要多久？資料與帳號歸誰所有？",
        a: "個人／品牌形象網站搭配標準 CMS 約 1～2 週可上線；含多頁面或 Google Apps Script／跨平台自動化串接約 2～4 週，視需求複雜度而定。交付後網站、資料與管理帳號皆歸您所有，並提供基本操作協助與後續調整諮詢。"
      },
      {
        q: "Adobe Premiere 影像剪輯怎麼配合？（需要自備素材嗎？）",
        a: "目前承接純後製剪輯（由您提供拍攝好的影音素材，透過雲端硬碟傳檔即可），包含節奏編排、調色與字幕後製，交片前皆含兩次內微調。若有活動紀錄、品牌短片或教學影片需求，歡迎先傳參考風格討論交期與報價。"
      },
      {
        q: "除了接案，也接受社團、營隊或學生資訊課程合作嗎？",
        a: "可以！我有國小社團、跨齡品格營隊與資訊科技教材開發經驗，可依對象年齡與主題（如程式邏輯、AI 工具體驗、社團互動課程）一起討論合適的課程安排。"
      }
    ]
  },
  contact: {
    title: "聯絡與合作方式",
    subtitle: "歡迎系統與網站開發接案、AI 自動化工作流建置、影像剪輯合作，或資訊科技課程與工作坊邀約。",
    email: "1999wangweihao@gmail.com",
    githubUrl: "https://github.com/WANG-WEI-HAO",
    formEndpoint: "",
    topics: [
      "AI 自動化工作流、網站與 CMS 系統開發建置",
      "資訊科技課程設計、社團營隊與自動化工作坊",
      "Adobe Premiere 影像後製剪輯接案"
    ]
  }
};
