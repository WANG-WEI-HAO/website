import { escapeAttr } from "./constants.js";
import {
  DEVICE_LABELS,
  SOURCE_LABELS,
  fetchAnalyticsSummary,
  subscribeLivePresence
} from "../../services/analytics-service.js";

const SECTION_LABELS = {
  "hero-section": "首頁 Hero",
  about: "關於我",
  expertise: "跨域專長",
  projects: "線上作品",
  "trust-section": "夥伴回饋",
  credentials: "學經歷與認證",
  "philosophy-section": "教學理念",
  "cooperation-section": "合作流程",
  contact: "聯絡合作",
  "digital-card-page": "獨立名片頁 (/card)"
};

const EVENT_TYPE_LABELS = {
  pageview: "瀏覽官網",
  project_click: "點擊作品",
  qr_open: "開啟名片 QR",
  social_click: "點擊社群",
  contact_click: "聯絡互動"
};

function formatTimeHm(ms) {
  if (!ms) return "--:--";
  return new Date(ms).toLocaleTimeString("zh-TW", {
    timeZone: "Asia/Taipei",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

function formatDelta(todayVal, yesterdayVal, unit = "") {
  if (yesterdayVal === 0 && todayVal === 0) return "尚無昨日資料";
  const diff = todayVal - yesterdayVal;
  if (diff > 0) return `較昨日 +${diff}${unit}`;
  if (diff < 0) return `較昨日 ${diff}${unit}`;
  return "與昨日持平";
}

export function renderAnalyticsPanel() {
  return `
    <div class="an-header-row">
      <div>
        <h2 style="margin:0;">網站即時分析</h2>
        <p class="an-sub">區分「不重複人數（獨立裝置）」與「瀏覽人次（總次數）」，掌握真實造訪狀況。</p>
      </div>
      <div class="an-header-actions">
        <button type="button" id="btn-an-refresh" class="btn btn-secondary btn-sm">↻ 更新</button>
        <button type="button" id="btn-an-back" class="btn btn-secondary btn-sm">← 返回編輯</button>
      </div>
    </div>

    <div class="an-live-card" id="an-live-card">
      <div class="an-live-top">
        <span class="an-live-badge"><span class="an-pulse-dot" aria-hidden="true"></span>目前即時在線（不重複裝置）</span>
        <span class="an-live-time" id="an-live-updated">連線中…</span>
      </div>
      <div class="an-live-main">
        <strong class="an-live-num" id="an-live-count">—</strong>
        <span class="an-live-unit">台裝置正在瀏覽</span>
      </div>
      <div class="an-live-meta" id="an-live-breakdown">正在同步即時心跳…</div>
      <div class="an-live-visitors" id="an-live-visitors"></div>
    </div>

    <div id="an-summary-body" class="an-summary-body">
      <div class="an-loading">正在讀取近 14 天分析資料…</div>
    </div>

    <div class="an-card an-tools-card">
      <div class="an-card-head">
        <h3>🔗 快速連結</h3>
      </div>
      <div class="an-tools-actions">
        <a href="index.html" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">🌐 公開官網 ↗</a>
        <a href="card.html" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">🪪 數位名片 ↗</a>
        <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Search Console ↗</a>
      </div>
    </div>
  `;
}

function buildTrendChartHtml(series = [], mode = "uniques") {
  if (!series.length) {
    return `<div class="an-empty">尚無瀏覽趨勢資料</div>`;
  }
  const isUniqueMode = mode === "uniques";
  const maxVal = Math.max(1, ...series.map((d) => (isUniqueMode ? d.uniques : d.views)));
  const bars = series
    .map((d, idx) => {
      const val = isUniqueMode ? d.uniques : d.views;
      const pct = Math.max(4, Math.round((val / maxVal) * 100));
      const showLabel = idx === 0 || idx === series.length - 1 || idx % 3 === 0;
      const tip = `${d.dateKey}：不重複 ${d.uniques} 人（裝置）· 瀏覽 ${d.views} 人次`;
      return `
        <div class="an-bar-col ${d.isToday ? "is-today" : ""}" title="${escapeAttr(tip)}">
          <span class="an-bar-val">${val > 0 ? val : ""}</span>
          <div class="an-bar-track">
            <div class="an-bar-fill ${isUniqueMode ? "" : "is-views-mode"}" style="height:${val > 0 ? pct : 2}%;"></div>
          </div>
          <span class="an-bar-date">${showLabel ? escapeAttr(d.label) : ""}</span>
        </div>
      `;
    })
    .join("");

  return `<div class="an-bar-chart" role="img" aria-label="近 14 天${isUniqueMode ? "不重複人數" : "瀏覽人次"}趨勢圖">${bars}</div>`;
}

function buildDeviceBlockHtml(title, bucket, unitLabel) {
  if (!bucket || bucket.total === 0) {
    return `
      <div class="an-dev-group">
        <div class="an-dev-group-head"><span>${escapeAttr(title)}</span><small>尚無資料</small></div>
      </div>
    `;
  }
  return `
    <div class="an-dev-group">
      <div class="an-dev-group-head">
        <span>${escapeAttr(title)}</span>
        <strong>共 ${bucket.total} ${escapeAttr(unitLabel)}</strong>
      </div>
      <div class="an-device-bar">
        ${bucket.mobile.pct > 0 ? `<div class="an-dev-seg is-mobile" style="width:${bucket.mobile.pct}%;" title="手機 ${bucket.mobile.count} ${unitLabel}（${bucket.mobile.pct}%）"></div>` : ""}
        ${bucket.desktop.pct > 0 ? `<div class="an-dev-seg is-desktop" style="width:${bucket.desktop.pct}%;" title="桌機 ${bucket.desktop.count} ${unitLabel}（${bucket.desktop.pct}%）"></div>` : ""}
        ${bucket.tablet.pct > 0 ? `<div class="an-dev-seg is-tablet" style="width:${bucket.tablet.pct}%;" title="平板 ${bucket.tablet.count} ${unitLabel}（${bucket.tablet.pct}%）"></div>` : ""}
      </div>
      <div class="an-device-legend">
        <span><i class="dot is-mobile"></i>手機 <strong>${bucket.mobile.count} ${escapeAttr(unitLabel)}</strong>（${bucket.mobile.pct}%）</span>
        <span><i class="dot is-desktop"></i>桌機 <strong>${bucket.desktop.count} ${escapeAttr(unitLabel)}</strong>（${bucket.desktop.pct}%）</span>
        ${bucket.tablet.count > 0 ? `<span><i class="dot is-tablet"></i>平板 <strong>${bucket.tablet.count} ${escapeAttr(unitLabel)}</strong>（${bucket.tablet.pct}%）</span>` : ""}
      </div>
    </div>
  `;
}

function renderSummaryHtml(data, trendMode = "uniques") {
  if (!data || !data.configured) {
    return `
      <div class="an-card">
        <div class="an-empty">尚未連線至 Firebase，無法讀取雲端統計資料。</div>
      </div>
    `;
  }

  const devUnique = data.deviceBreakdown?.byUnique;
  const devViews = data.deviceBreakdown?.byViews;
  const hasDevices = (devUnique?.total || 0) > 0 || (devViews?.total || 0) > 0;

  const sourcesHtml = data.sourceBreakdown.length
    ? data.sourceBreakdown
        .map(
          (s) => `
        <div class="an-row-bar">
          <div class="an-row-meta">
            <span>${escapeAttr(s.label)}</span>
            <strong>${s.uniques} 人（${s.uniquePct}%）<small class="an-muted-inline"> · ${s.views} 人次</small></strong>
          </div>
          <div class="an-progress">
            <div class="an-progress-fill" style="width:${Math.max(4, s.uniquePct)}%;"></div>
          </div>
        </div>
      `
        )
        .join("")
    : `<div class="an-empty">尚無來源記錄，訪客造訪前台後就會自動顯示。</div>`;

  const projectsHtml = data.topProjects.length
    ? data.topProjects
        .map(
          (p, i) => `
        <div class="an-rank-row">
          <span class="an-rank-num">${i + 1}</span>
          <span class="an-rank-label" title="${escapeAttr(p.label)}">${escapeAttr(p.label)}</span>
          <strong class="an-rank-val">${p.uniques} 人 <small class="an-muted-inline">(${p.clicks} 次)</small></strong>
        </div>
      `
        )
        .join("")
    : `<div class="an-empty">尚無作品點擊紀錄（訪客點擊「造訪網站 ↗」後即時統計）。</div>`;

  const recentHtml = data.recentEvents.length
    ? data.recentEvents
        .slice(0, 8)
        .map((ev) => {
          const action = EVENT_TYPE_LABELS[ev.type] || ev.type;
          const detail = ev.targetLabel ? ` · ${escapeAttr(ev.targetLabel)}` : "";
          const meta = `${DEVICE_LABELS[ev.device] || ev.device} · ${SOURCE_LABELS[ev.source] || ev.source}`;
          return `
            <div class="an-feed-row">
              <span class="an-feed-time">${formatTimeHm(ev.createdMs)}</span>
              <span class="an-feed-text"><strong>${escapeAttr(action)}</strong>${detail}<small>${escapeAttr(meta)}</small></span>
            </div>
          `;
        })
        .join("")
    : `<div class="an-empty">尚無最近互動紀錄。</div>`;

  return `
    <div class="an-legend-note">
      <strong>口徑說明：</strong>「<strong>不重複人數（裝置）</strong>」以獨立瀏覽器／裝置去重計算；「<strong>瀏覽人次</strong>」為總開啟次數。
    </div>

    <div class="an-kpi-grid">
      <div class="an-kpi is-highlight">
        <span class="an-kpi-label">今日不重複人數（裝置）</span>
        <strong class="an-kpi-val">${data.todayUniques}<small class="an-kpi-unit">人</small></strong>
        <span class="an-kpi-foot">${escapeAttr(formatDelta(data.todayUniques, data.yesterdayUniques, " 人"))}</span>
      </div>
      <div class="an-kpi">
        <span class="an-kpi-label">今日瀏覽人次</span>
        <strong class="an-kpi-val">${data.todayPageviews}<small class="an-kpi-unit">人次</small></strong>
        <span class="an-kpi-foot">${escapeAttr(formatDelta(data.todayPageviews, data.yesterdayPageviews, " 次"))}</span>
      </div>
      <div class="an-kpi is-highlight">
        <span class="an-kpi-label">近 ${data.days} 天不重複人數</span>
        <strong class="an-kpi-val">${data.lastNDaysUniques}<small class="an-kpi-unit">人</small></strong>
        <span class="an-kpi-foot">總累計 ${data.totalUniques} 台獨立裝置</span>
      </div>
      <div class="an-kpi">
        <span class="an-kpi-label">近 ${data.days} 天瀏覽人次</span>
        <strong class="an-kpi-val">${data.lastNDaysPageviews}<small class="an-kpi-unit">人次</small></strong>
        <span class="an-kpi-foot">總累計 ${data.totalPageviews} 人次</span>
      </div>
    </div>

    <div class="an-mini-strip">
      <span>💳 名片互動總計：<strong>${data.qrOpenUniques} 人</strong>（${data.qrOpenCount} 次）</span>
      <span>🔗 社群點擊：<strong>${data.socialClickCount} 次</strong></span>
      <span>✉️ 聯絡互動：<strong>${data.contactClickCount} 次</strong></span>
    </div>

    <div class="an-card">
      <div class="an-card-head">
        <h3>🪪 官網首頁 vs 獨立數位名片成效</h3>
      </div>
      <div class="an-kpi-grid" style="margin-bottom:10px;">
        <div class="an-kpi">
          <span class="an-kpi-label">🌐 官網首頁 (/)</span>
          <strong class="an-kpi-val">${data.pageBreakdown?.home?.uniques ?? 0}<small class="an-kpi-unit">人</small></strong>
          <span class="an-kpi-foot">共 ${data.pageBreakdown?.home?.views ?? 0} 人次瀏覽</span>
        </div>
        <div class="an-kpi is-highlight">
          <span class="an-kpi-label">🪪 數位名片 (/card)</span>
          <strong class="an-kpi-val">${data.pageBreakdown?.card?.uniques ?? 0}<small class="an-kpi-unit">人</small></strong>
          <span class="an-kpi-foot">共 ${data.pageBreakdown?.card?.views ?? 0} 人次瀏覽</span>
        </div>
      </div>
      <div class="an-card-metrics-row">
        <span>📥 存聯絡人：<strong>${data.cardStats?.vcfUniques ?? 0} 人</strong>（${data.cardStats?.vcfCount ?? 0} 次）</span>
        <span>🔄 翻面看 QR：<strong>${data.cardStats?.flipCount ?? 0} 次</strong></span>
        <span>🔦 現場亮碼：<strong>${data.cardStats?.spotlightCount ?? 0} 次</strong></span>
        <span>📤 分享名片：<strong>${data.cardStats?.shareCount ?? 0} 次</strong></span>
      </div>
    </div>

    <div class="an-card">
      <div class="an-card-head">
        <h3>📈 近 ${data.days} 天趨勢</h3>
        <div class="an-seg-toggle" role="group" aria-label="切換趨勢口徑">
          <button type="button" class="an-seg-btn ${trendMode === "uniques" ? "active" : ""}" data-trend-mode="uniques">不重複人數</button>
          <button type="button" class="an-seg-btn ${trendMode === "views" ? "active" : ""}" data-trend-mode="views">瀏覽人次</button>
        </div>
      </div>
      <div id="an-trend-chart-wrap">
        ${buildTrendChartHtml(data.dailySeries, trendMode)}
      </div>
    </div>

    <div class="an-card">
      <div class="an-card-head">
        <h3>📱 裝置分布（不重複裝置 vs 瀏覽人次）</h3>
      </div>
      ${
        hasDevices
          ? `
        ${buildDeviceBlockHtml("不重複裝置數（去重）", devUnique, "台")}
        <div class="an-dev-divider"></div>
        ${buildDeviceBlockHtml("各裝置瀏覽人次（含重複造訪）", devViews, "人次")}
      `
          : `<div class="an-empty">尚無裝置比例資料。</div>`
      }
    </div>

    <div class="an-card">
      <div class="an-card-head">
        <h3>🌐 流量來源管道</h3>
        <span class="an-card-hint" style="color:var(--brand-primary);">依不重複人數排序</span>
      </div>
      ${sourcesHtml}
    </div>

    <div class="an-card">
      <div class="an-card-head">
        <h3>🔥 熱門作品點擊排行</h3>
      </div>
      ${projectsHtml}
    </div>

    <div class="an-card">
      <div class="an-card-head">
        <h3>🕒 最近訪客動態</h3>
      </div>
      <div class="an-feed-list">${recentHtml}</div>
    </div>
  `;
}

export function mountAnalyticsPanel(rootEl, options = {}) {
  if (!rootEl) return () => {};
  let disposed = false;
  let unsubPresence = null;
  let latestSummary = null;
  let trendMode = "uniques";

  const liveCountEl = rootEl.querySelector("#an-live-count");
  const liveUpdatedEl = rootEl.querySelector("#an-live-updated");
  const liveBreakdownEl = rootEl.querySelector("#an-live-breakdown");
  const liveVisitorsEl = rootEl.querySelector("#an-live-visitors");
  const summaryBodyEl = rootEl.querySelector("#an-summary-body");
  const refreshBtn = rootEl.querySelector("#btn-an-refresh");
  const backBtn = rootEl.querySelector("#btn-an-back");

  if (backBtn && typeof options.onBackToEdit === "function") {
    backBtn.addEventListener("click", () => options.onBackToEdit());
  }

  const renderPresence = (p) => {
    if (disposed) return;
    if (liveCountEl) liveCountEl.textContent = String(p.onlineCount);
    if (liveUpdatedEl) {
      liveUpdatedEl.textContent = `即時同步 · ${formatTimeHm(p.updatedAt)}`;
    }
    if (liveBreakdownEl) {
      if (p.onlineCount === 0) {
        liveBreakdownEl.textContent = "目前無人停留於前台（新訪客進入將即時跳動）";
      } else {
        const parts = [];
        if (p.byDevice.mobile > 0) parts.push(`手機 ${p.byDevice.mobile} 台`);
        if (p.byDevice.desktop > 0) parts.push(`桌機 ${p.byDevice.desktop} 台`);
        if (p.byDevice.tablet > 0) parts.push(`平板 ${p.byDevice.tablet} 台`);
        liveBreakdownEl.textContent = parts.join(" · ") || "偵測中";
      }
    }
    if (liveVisitorsEl) {
      if (p.activeVisitors.length === 0) {
        liveVisitorsEl.innerHTML = "";
      } else {
        liveVisitorsEl.innerHTML = p.activeVisitors
          .slice(0, 5)
          .map((v) => {
            const dev = DEVICE_LABELS[v.device] || v.device;
            const src = SOURCE_LABELS[v.source] || v.source;
            const sec = SECTION_LABELS[v.section] || "瀏覽中";
            return `<span class="an-visitor-chip">${escapeAttr(dev)} · ${escapeAttr(src)} · 看「${escapeAttr(sec)}」</span>`;
          })
          .join("");
      }
    }
  };

  const paintSummary = () => {
    if (!summaryBodyEl || disposed || !latestSummary) return;
    summaryBodyEl.innerHTML = renderSummaryHtml(latestSummary, trendMode);
    summaryBodyEl.querySelectorAll("[data-trend-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.getAttribute("data-trend-mode") || "uniques";
        if (nextMode === trendMode) return;
        trendMode = nextMode;
        summaryBodyEl.querySelectorAll("[data-trend-mode]").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-trend-mode") === trendMode);
        });
        const chartWrap = summaryBodyEl.querySelector("#an-trend-chart-wrap");
        if (chartWrap) {
          chartWrap.innerHTML = buildTrendChartHtml(latestSummary.dailySeries, trendMode);
        }
      });
    });
  };

  const loadSummary = async () => {
    if (!summaryBodyEl || disposed) return;
    if (refreshBtn) refreshBtn.disabled = true;
    try {
      latestSummary = await fetchAnalyticsSummary(14);
      paintSummary();
    } catch (err) {
      if (!disposed) {
        summaryBodyEl.innerHTML = `<div class="an-card"><div class="an-empty" style="color:#cf222e;">無法讀取統計資料：${escapeAttr(err.message)}</div></div>`;
      }
    } finally {
      if (refreshBtn && !disposed) refreshBtn.disabled = false;
    }
  };

  if (refreshBtn) {
    refreshBtn.addEventListener("click", loadSummary);
  }

  subscribeLivePresence(renderPresence, (err) => {
    if (!disposed && liveBreakdownEl) {
      liveBreakdownEl.textContent = `即時連線失敗：${err?.message || "請檢查權限"}`;
    }
  }).then((unsub) => {
    if (disposed) {
      if (typeof unsub === "function") unsub();
    } else {
      unsubPresence = unsub;
    }
  });

  loadSummary();

  return () => {
    disposed = true;
    if (typeof unsubPresence === "function") {
      unsubPresence();
      unsubPresence = null;
    }
  };
}
