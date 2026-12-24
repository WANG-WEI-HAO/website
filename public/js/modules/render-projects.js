function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isDirectVideoUrl(url = "") {
  const raw = String(url || "").trim();
  if (!raw) return false;
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(raw) || /firebasestorage\.googleapis\.com/i.test(raw);
}

function getEmbedUrl(url = "") {
  const raw = String(url || "").trim();
  if (!raw) return null;

  const ytMatch = raw.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&iv_load_policy=3&modestbranding=1&playsinline=1`;
  }

  const vimeoMatch = raw.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?title=0&byline=0&portrait=0`;
  }

  return null;
}

export function renderProjects(container, projects = [], videos = [], hiddenSub = {}, sectionTitles = {}) {
  if (!container) return;
  const showFilter = !hiddenSub["projects.filter"];
  const showCards = !hiddenSub["projects.cards"];
  const showVideos = !hiddenSub["projects.videos"];
  const projTitle = sectionTitles.projectsTitle || "線上作品與系統實績";
  const projSub = sectionTitles.projectsSubtitle || "結合實際成效與系統運作架構，展示已上線維運的自動化工具、教學平台與服務網站。";
  const vidTitle = sectionTitles.videosTitle || "Adobe Premiere 影像剪輯作品";
  const vidSub = sectionTitles.videosSubtitle || "從企劃分鏡到 Adobe Premiere 節奏剪輯與後製調色。";

  const cardsHtml = showCards
    ? projects
        .map(
          (project) => `
      <article class="project-card" data-category="${escapeHtml(project.category || "all")}">
        <div>
          <div class="project-meta">
            <span class="project-tag">${escapeHtml(project.tag)}</span>
            <span class="project-host">${escapeHtml(project.host)}</span>
          </div>
          <h3>${escapeHtml(project.title)}</h3>
          ${project.impact ? `<div class="project-impact">${escapeHtml(project.impact)}</div>` : ""}
          <p>${escapeHtml(project.description)}</p>
          ${project.archFlow ? `<div class="project-arch"><span>運作架構：</span>${escapeHtml(project.archFlow)}</div>` : ""}
        </div>
        <div class="project-footer">
          <a class="project-link" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.linkText || "造訪網站 ↗")}</a>
        </div>
      </article>
    `
        )
        .join("")
    : "";

  const videosHtml = showVideos
    ? (videos || [])
        .map((v) => {
          const rawUrl = String(v.url || "").trim();
          const directVideo = isDirectVideoUrl(rawUrl);
          const embedUrl = directVideo ? null : getEmbedUrl(rawUrl);

          let mediaHtml = `<div class="video-placeholder"><span>${escapeHtml(v.category || "影像作品")}</span><small>${escapeHtml(v.duration || "支援 MP4 直連 / YouTube / Vimeo")}</small></div>`;
          if (directVideo) {
            mediaHtml = `
          <div class="video-frame custom-video-box">
            <video src="${escapeHtml(rawUrl)}" playsinline preload="metadata" oncontextmenu="return false;"></video>
            <div class="cv-controls">
              <button type="button" class="cv-btn cv-play" aria-label="播放或暫停">▶</button>
              <input type="range" class="cv-seek" min="0" max="100" step="0.1" value="0" aria-label="影片時間軸" />
              <span class="cv-time">0:00 / 0:00</span>
              <button type="button" class="cv-btn cv-fs" aria-label="放大或縮小全螢幕">⛶</button>
            </div>
          </div>`;
          } else if (embedUrl) {
            mediaHtml = `<div class="video-frame"><iframe src="${escapeHtml(embedUrl)}" title="${escapeHtml(v.title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`;
          }

          return `
        <article class="video-card">
          ${mediaHtml}
          <div class="video-body">
            <div class="project-meta">
              <span class="project-tag">${escapeHtml(v.category || "影像剪輯")}</span>
              ${v.duration ? `<span class="project-host">${escapeHtml(v.duration)}</span>` : ""}
            </div>
            <h3>${escapeHtml(v.title)}</h3>
            <p>${escapeHtml(v.description)}</p>
          </div>
        </article>
      `;
        })
        .join("")
    : "";

  container.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-label">Websites &amp; Projects</span>
        <h2 class="section-title">${escapeHtml(projTitle)}</h2>
        <p class="section-subtitle">${escapeHtml(projSub)}</p>
      </div>

      ${
        showFilter && showCards
          ? `
      <div class="filter-bar" role="group" aria-label="作品分類篩選">
        <button type="button" class="filter-btn active" data-filter="all">全部作品</button>
        <button type="button" class="filter-btn" data-filter="edu">教學與學習</button>
        <button type="button" class="filter-btn" data-filter="community">社群與資訊網</button>
        <button type="button" class="filter-btn" data-filter="automation">自動化與系統</button>
      </div>`
          : ""
      }

      ${showCards ? `<div class="projects-grid">${cardsHtml}</div>` : ""}

      ${
        videosHtml
          ? `
        <div class="videos-block">
          <div class="section-header" style="margin-bottom:24px;">
            <span class="section-label">Video &amp; Premiere Showreel</span>
            <h3 class="section-title" style="font-size:1.45rem;">${escapeHtml(vidTitle)}</h3>
            <p class="section-subtitle">${escapeHtml(vidSub)}</p>
          </div>
          <div class="videos-grid">${videosHtml}</div>
        </div>
      `
          : ""
      }
    </div>
  `;

  const filterButtons = container.querySelectorAll(".filter-btn");
  const projectCards = container.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-filter");
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      projectCards.forEach((card) => {
        const cardCat = card.getAttribute("data-category") || "";
        if (category === "all" || cardCat.split(" ").includes(category)) {
          card.classList.remove("hidden");
        } else {
          card.classList.add("hidden");
        }
      });
    });
  });

  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  container.querySelectorAll(".custom-video-box").forEach((box) => {
    const video = box.querySelector("video");
    const playBtn = box.querySelector(".cv-play");
    const seek = box.querySelector(".cv-seek");
    const timeEl = box.querySelector(".cv-time");
    const fsBtn = box.querySelector(".cv-fs");
    if (!video || !playBtn || !seek || !timeEl || !fsBtn) return;

    const togglePlay = () => {
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const syncUi = () => {
      playBtn.textContent = video.paused ? "▶" : "❚❚";
      const dur = video.duration || 0;
      seek.value = dur > 0 ? String((video.currentTime / dur) * 100) : "0";
      timeEl.textContent = `${formatTime(video.currentTime)} / ${formatTime(dur)}`;
    };

    video.addEventListener("click", togglePlay);
    playBtn.addEventListener("click", togglePlay);
    video.addEventListener("play", syncUi);
    video.addEventListener("pause", syncUi);
    video.addEventListener("loadedmetadata", syncUi);
    video.addEventListener("timeupdate", syncUi);
    video.addEventListener("ended", syncUi);

    seek.addEventListener("input", () => {
      const dur = video.duration || 0;
      if (dur > 0) {
        video.currentTime = (Number(seek.value) / 100) * dur;
      }
    });

    fsBtn.addEventListener("click", () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (box.requestFullscreen) {
        box.requestFullscreen().catch(() => {});
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    });
  });
}
