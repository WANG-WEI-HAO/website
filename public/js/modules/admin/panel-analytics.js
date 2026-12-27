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
  contact: "聯絡合作"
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

export function renderAnalyticsPanel() {
  return `
    <div class="an-header-row">
      <div>
        <h2 style="margin:0;">網站即時分析</h2>
        <p class="an-sub">即時追蹤目前在線人數、近 14 天瀏覽趨勢、來源管道與熱門作品點擊。</p>
      </div>
      <button type="button" id="btn-an-refresh" class="btn btn-secondary btn-sm">↻ 重新整理</button>
    </div>

    <div class="an-live-card" id="an-live-card">
      <div class="an-live-top">
        <span class="an-live-badge"><span class="an-pulse-dot" aria-hidden="true"></span>即時在線人數</span>
        <span class="an-live-time" id="an-live-updated">連線中…</span>
      </div>
      <div class="an-live-main">
        <strong class="an-live-num" id="an-live-count">—</strong>
        <span class="an-live-unit">位訪客正在瀏覽</span>
      </div>
      <div class="an-live-meta" id="an-live-breakdown">正在同步即時心跳…</div>
      <div class="an-live-visitors" id="an-live-visitors"></div>
    </div>

    <div id="an-summary-body" class="an-summary-body">
      <div class="an-loading">正在讀取近 14 天分析資料…</div>
    </div>

    <div class="an-card an-tools-card">
      <div class="an-card-head">
        <h3>📲 行動管理與外部工具</h3>
      </div>
      <p class="an-card-desc">將「王煒豪官網 CMS」安裝到手機主畫面（PWA），隨時一鍵開啟看即時在線人數與編輯網站。</p>
      <div class="an-tools-actions">
        <button type="button" id="btn-an-install-pwa" class="btn btn-primary btn-sm">📲 安裝 CMS 為手機 App</button>
        <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Google Search Console ↗</a>
        <a href="index.html" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">前往前台測試 ↗</a>
      </div>
    </div>
  `;
}

function buildTrendChartHtml(series = []) {
  if (!series.length) {
    return `<div class="an-empty">尚無瀏覽趨勢資料</div>`;
  }
  const maxVal = Math.max(1, ...series.map((d) => d.views));
  const bars = series
    .map((d, idx) => {
      const pct = Math.max(4, Math.round((d.views / maxVal) * 100));
      const showLabel = idx === 0 || idx === series.length - 1 || idx % 3 === 0;
      const tip = `${d.dateKey}：${d.views} 次瀏覽（${d.uniques} 位訪客）`;
      return `
        <div class="an-bar-col ${d.isToday ? "is-today" : ""}" title="${escapeAttr(tip)}">
          <span class="an-bar-val">${d.views > 0 ? d.views : ""}</span>
          <div class="an-bar-track">
            <div class="an-bar-fill" style="height:${d.views > 0 ? pct : 2}%;"></div>
          </div>
          <span class="an-bar-date">${showLabel ? escapeAttr(d.label) : ""}</span>
        </div>
      `;
    })
    .join("");

  return `<div class="an-bar-chart" role="img" aria-label="近 14 天瀏覽趨勢長條圖">${bars}</div>`;
}

function renderSummaryHtml(data) {
  if (!data || !data.configured) {
    return `
      <div class="an-card">
        <div class="an-empty">尚未連線至 Firebase，無法讀取雲端統計資料。</div>
      </div>
    `;
  }

  const diffYesterday = data.todayPageviews - data.yesterdayPageviews;
  const deltaText =
    data.yesterdayPageviews === 0 && data.todayPageviews === 0
      ? "尚無昨日資料"
      : diffYesterday > 0
      ? `較昨日 +${diffYesterday}`
      : diffYesterday < 0
      ? `較昨日 ${diffYesterday}`
      : "與昨日持平";

  const dev = data.deviceBreakdown;
  const hasDevices = dev.mobile.count + dev.desktop.count + dev.tablet.count > 0;

  const sourcesHtml = data.sourceBreakdown.length
    ? data.sourceBreakdown
        .map(
          (s) => `
        <div class="an-row-bar">
          <div class="an-row-meta">
            <span>${escapeAttr(s.label)}</span>
            <strong>${s.count} 次（${s.pct}%）</strong>
          </div>
          <div class="an-progress">
            <div class="an-progress-fill" style="width:${Math.max(4, s.pct)}%;"></div>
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
          <strong class="an-rank-val">${p.clicks} 次</strong>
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
    <div class="an-kpi-grid">
      <div class="an-kpi">
        <span class="an-kpi-label">今日瀏覽</span>
        <strong class="an-kpi-val">${data.todayPageviews}</strong>
        <span class="an-kpi-foot">${escapeAttr(deltaText)}</span>
      </div>
      <div class="an-kpi">
        <span class="an-kpi-label">今日獨立訪客</span>
        <strong class="an-kpi-val">${data.todayUniques}</strong>
        <span class="an-kpi-foot">累計 ${data.totalUniques} 位</span>
      </div>
      <div class="an-kpi">
        <span class="an-kpi-label">近 ${data.days} 天瀏覽</span>
        <strong class="an-kpi-val">${data.lastNDaysPageviews}</strong>
        <span class="an-kpi-foot">總累計 ${data.totalPageviews} 次</span>
      </div>
      <div class="an-kpi">
        <span class="an-kpi-label">數位名片 QR 開啟</span>
        <strong class="an-kpi-val">${data.qrOpenCount}</strong>
        <span class="an-kpi-foot">社群 ${data.socialClickCount} · 聯絡 ${data.contactClickCount}</span>
      </div>
    </div>

    <div class="an-card">
      <div class="an-card-head">
        <h3>📈 近 ${data.days} 天瀏覽趨勢</h3>
        <span class="an-card-hint">橘色為今日</span>
      </div>
      ${buildTrendChartHtml(data.dailySeries)}
    </div>

    <div class="an-card">
      <div class="an-card-head">
        <h3>📱 訪客裝置比例</h3>
      </div>
      ${
        hasDevices
          ? `
        <div class="an-device-bar">
          ${dev.mobile.pct > 0 ? `<div class="an-dev-seg is-mobile" style="width:${dev.mobile.pct}%;" title="手機 ${dev.mobile.pct}%"></div>` : ""}
          ${dev.desktop.pct > 0 ? `<div class="an-dev-seg is-desktop" style="width:${dev.desktop.pct}%;" title="桌機 ${dev.desktop.pct}%"></div>` : ""}
          ${dev.tablet.pct > 0 ? `<div class="an-dev-seg is-tablet" style="width:${dev.tablet.pct}%;" title="平板 ${dev.tablet.pct}%"></div>` : ""}
        </div>
        <div class="an-device-legend">
          <span><i class="dot is-mobile"></i>手機 <strong>${dev.mobile.pct}%</strong>（${dev.mobile.count}）</span>
          <span><i class="dot is-desktop"></i>桌機 <strong>${dev.desktop.pct}%</strong>（${dev.desktop.count}）</span>
          ${dev.tablet.count > 0 ? `<span><i class="dot is-tablet"></i>平板 <strong>${dev.tablet.pct}%</strong>（${dev.tablet.count}）</span>` : ""}
        </div>
      `
          : `<div class="an-empty">尚無裝置比例資料。</div>`
      }
    </div>

    <div class="an-card">
      <div class="an-card-head">
        <h3>🌐 流量來源管道</h3>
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

  const liveCountEl = rootEl.querySelector("#an-live-count");
  const liveUpdatedEl = rootEl.querySelector("#an-live-updated");
  const liveBreakdownEl = rootEl.querySelector("#an-live-breakdown");
  const liveVisitorsEl = rootEl.querySelector("#an-live-visitors");
  const summaryBodyEl = rootEl.querySelector("#an-summary-body");
  const refreshBtn = rootEl.querySelector("#btn-an-refresh");
  const installPwaBtn = rootEl.querySelector("#btn-an-install-pwa");

  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  if (installPwaBtn && isStandalone) {
    installPwaBtn.textContent = "✅ 已安裝為獨立 App";
    installPwaBtn.disabled = true;
  } else if (installPwaBtn && typeof options.onInstallPwa === "function") {
    installPwaBtn.addEventListener("click", () => options.onInstallPwa());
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
        if (p.byDevice.mobile > 0) parts.push(`手機 ${p.byDevice.mobile}`);
        if (p.byDevice.desktop > 0) parts.push(`桌機 ${p.byDevice.desktop}`);
        if (p.byDevice.tablet > 0) parts.push(`平板 ${p.byDevice.tablet}`);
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

  const loadSummary = async () => {
    if (!summaryBodyEl || disposed) return;
    if (refreshBtn) refreshBtn.disabled = true;
    try {
      const summary = await fetchAnalyticsSummary(14);
      if (!disposed) {
        summaryBodyEl.innerHTML = renderSummaryHtml(summary);
      }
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
