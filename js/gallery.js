// みんなの作品ギャラリー：data/gallery-data.js の作品データから展示ルームと拡大表示を組み立てる
(() => {
  // gallery.html は pages/ 配下にあるため、データ内のパス（サイトのトップ基準）に付ける
  const SITE_ROOT = "../";
  const FRAMES = ["wood", "ivory", "dark"];

  const roomsEl = document.querySelector("#gallery-rooms");
  if (!roomsEl) {
    return;
  }

  const themeFilterEl = document.querySelector("#gallery-theme-filter");
  const genreFilterEl = document.querySelector("#gallery-genre-filter");
  const statusEl = document.querySelector("#gallery-status");
  const emptyEl = document.querySelector("#gallery-empty");
  const previewNoticeEl = document.querySelector("#gallery-preview-notice");

  const data = window.MASAKI_GALLERY || {};
  let themes = Array.isArray(data.themes) ? data.themes : [];
  const genres = data.genres || {};

  // ファイルを直接開いたとき・localhost のときだけ、Git管理外の非公開プレビュー用データを読む。
  // 本番サイトでは読み込まない（_private/ は公開ファイルに含まれない）。
  const isLocal =
    location.protocol === "file:" ||
    ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);

  function loadPreviewData() {
    return new Promise((resolve) => {
      if (!isLocal) {
        resolve(null);
        return;
      }
      const script = document.createElement("script");
      script.src = SITE_ROOT + "_private/gallery-preview-data.js";
      script.onload = () => resolve(window.MASAKI_GALLERY_PREVIEW || null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text) {
      node.textContent = text;
    }
    return node;
  }

  function formatDate(value) {
    return String(value).replace(/-/g, ".");
  }

  function metaText(work) {
    const parts = [];
    if (work.creator) {
      parts.push("作：" + work.creator);
    }
    if (work.genre && genres[work.genre]) {
      parts.push(genres[work.genre]);
    }
    if (work.date) {
      parts.push("掲載日 " + formatDate(work.date));
    }
    return parts.join(" ／ ");
  }

  const state = {
    works: [],
    previewIds: new Set(),
    theme: "all",
    genre: "all",
  };

  function visibleThemes() {
    return themes.filter((theme) => state.works.some((work) => work.themes.includes(theme.id)));
  }

  function worksOf(themeId) {
    return state.works.filter(
      (work) =>
        work.themes.includes(themeId) && (state.genre === "all" || work.genre === state.genre),
    );
  }

  // ===== 絞り込みボタン =====
  function filterButton(label, count, pressed, onClick) {
    const button = el("button", "gallery-filter-button", label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(pressed));
    if (count !== null) {
      button.appendChild(el("span", "gallery-filter-count", count + "点"));
    }
    button.addEventListener("click", onClick);
    return button;
  }

  function renderFilters() {
    const shownThemes = visibleThemes();
    themeFilterEl.replaceChildren();
    themeFilterEl.hidden = shownThemes.length === 0;
    themeFilterEl.appendChild(
      filterButton("すべて", state.works.length, state.theme === "all", () => selectTheme("all")),
    );
    shownThemes.forEach((theme) => {
      const count = state.works.filter((work) => work.themes.includes(theme.id)).length;
      themeFilterEl.appendChild(
        filterButton(theme.label, count, state.theme === theme.id, () => selectTheme(theme.id)),
      );
    });

    // ジャンルは作品に2種類以上付いたときだけ絞り込みを出す
    const usedGenres = Object.keys(genres).filter((id) =>
      state.works.some((work) => work.genre === id),
    );
    genreFilterEl.replaceChildren();
    genreFilterEl.hidden = usedGenres.length < 2;
    if (usedGenres.length >= 2) {
      genreFilterEl.appendChild(
        filterButton("すべてのジャンル", null, state.genre === "all", () => selectGenre("all")),
      );
      usedGenres.forEach((id) => {
        genreFilterEl.appendChild(
          filterButton(genres[id], null, state.genre === id, () => selectGenre(id)),
        );
      });
    }
  }

  function selectTheme(id) {
    state.theme = id;
    const url = location.pathname + location.search + (id === "all" ? "" : "#" + id);
    history.replaceState(null, "", url);
    render();
  }

  function selectGenre(id) {
    state.genre = id;
    render();
  }

  // ===== 展示ルーム =====
  function buildRoomHeading(theme, titleId) {
    const copy = el("div", "gallery-room-copy");
    if (theme.eyebrow) {
      copy.appendChild(el("p", "eyebrow", theme.eyebrow));
    }
    const title = el("h2", "gallery-room-title", theme.label);
    title.id = titleId;
    copy.appendChild(title);
    if (theme.description) {
      copy.appendChild(el("p", "gallery-room-description", theme.description));
    }

    if (!theme.banner) {
      const heading = el("div", "gallery-room-heading");
      heading.appendChild(copy);
      return heading;
    }

    // バナーは装飾画像。見出し・説明は画像に焼き込まずHTMLで重ねる
    const banner = el("div", "gallery-banner");
    const img = document.createElement("img");
    img.className = "gallery-banner-image";
    img.src = SITE_ROOT + theme.banner;
    img.alt = "";
    if (theme.bannerWidth && theme.bannerHeight) {
      img.width = theme.bannerWidth;
      img.height = theme.bannerHeight;
    }
    img.decoding = "async";
    banner.append(img, copy);
    return banner;
  }

  function buildArt(work, list, index) {
    const item = el("li", "gallery-item");
    const setRatio = (w, h) => item.style.setProperty("--art-ratio", String(w / h));
    if (work.width && work.height) {
      setRatio(work.width, work.height);
    }

    const figure = el("figure", "gallery-art");
    // link のある作品（年賀カードなど操作できる作品）は拡大表示ではなく作品ページへ移動する
    const href = work.link ? SITE_ROOT + work.link : null;
    const opener = el(href ? "a" : "button", href ? "gallery-art-button gallery-art-link" : "gallery-art-button");
    if (href) {
      opener.href = href;
      // 同じリンクをキャプション内の「開く」ボタンにも置くため、額縁側は読み上げ・Tab移動から外す
      opener.tabIndex = -1;
      opener.setAttribute("aria-hidden", "true");
    } else {
      opener.type = "button";
      opener.addEventListener("click", () => openLightbox(list, index, opener));
    }

    const frameName = FRAMES.includes(work.frame) ? work.frame : "wood";
    const frame = el("span", "gallery-frame gallery-frame--" + frameName);
    const mat = el("span", "gallery-mat");
    const img = document.createElement("img");
    img.src = SITE_ROOT + work.image;
    img.alt = work.alt || work.title || "作品";
    if (work.width && work.height) {
      img.width = work.width;
      img.height = work.height;
    } else {
      img.addEventListener("load", () => setRatio(img.naturalWidth, img.naturalHeight), { once: true });
    }
    img.loading = "lazy";
    img.decoding = "async";
    mat.appendChild(img);
    frame.appendChild(mat);
    opener.appendChild(frame);
    if (!href) {
      opener.appendChild(el("span", "sr-only", "（拡大表示）"));
    }
    figure.appendChild(opener);

    const caption = el("figcaption", "gallery-caption");
    if (work.title) {
      caption.appendChild(el("strong", "gallery-caption-title", work.title));
    }
    const meta = metaText(work);
    if (meta) {
      caption.appendChild(el("p", "gallery-caption-meta", meta));
    }
    if (work.comment) {
      caption.appendChild(el("p", "gallery-caption-comment", work.comment));
    }
    if (href) {
      const action = el("p", "gallery-art-action");
      const link = el("a", "button button-primary gallery-open-link", work.linkLabel || "作品を開く");
      link.href = href;
      action.appendChild(link);
      if (work.linkNote) {
        action.appendChild(el("span", "gallery-open-note", work.linkNote));
      }
      caption.appendChild(action);
    }
    if (state.previewIds.has(work.id)) {
      const note = el("p", "gallery-preview-badge-row");
      note.appendChild(el("span", "gallery-preview-badge", "非公開プレビュー"));
      if (work.previewNote) {
        note.appendChild(el("span", "gallery-preview-note", work.previewNote));
      }
      caption.appendChild(note);
    }
    if (caption.childNodes.length) {
      figure.appendChild(caption);
    }

    item.appendChild(figure);
    return item;
  }

  function buildRoom(theme, works) {
    const titleId = "gallery-room-title-" + theme.id;
    const room = el("section", "gallery-room");
    room.id = "room-" + theme.id;
    room.setAttribute("aria-labelledby", titleId);
    room.appendChild(buildRoomHeading(theme, titleId));

    const wall = el("div", "gallery-wall");
    const grid = el("ul", "gallery-grid");
    grid.dataset.count = String(works.length);
    // 拡大表示の前後移動は、拡大表示できる作品（link のない作品）だけで行う
    const viewable = works.filter((work) => !work.link);
    works.forEach((work) => grid.appendChild(buildArt(work, viewable, viewable.indexOf(work))));
    wall.appendChild(grid);
    room.appendChild(wall);
    return room;
  }

  function render() {
    renderFilters();
    roomsEl.replaceChildren();

    let shownCount = 0;
    visibleThemes()
      .filter((theme) => state.theme === "all" || theme.id === state.theme)
      .forEach((theme) => {
        const works = worksOf(theme.id);
        if (works.length) {
          roomsEl.appendChild(buildRoom(theme, works));
          shownCount += works.length;
        }
      });

    const hasRooms = roomsEl.children.length > 0;
    emptyEl.hidden = hasRooms;
    if (!hasRooms && state.works.length) {
      emptyEl.querySelector("h2").textContent = "該当する作品がありません";
      emptyEl.querySelector("p").textContent = "別の展示テーマやジャンルを選んでください。";
    }

    const theme = themes.find((t) => t.id === state.theme);
    statusEl.textContent = (theme ? theme.label : "すべての展示") + "：" + shownCount + "点の作品を表示しています";
  }

  // ===== 拡大表示（ライトボックス） =====
  const lb = {
    dialog: document.querySelector("#gallery-lightbox"),
    stage: document.querySelector("#gallery-lightbox-stage"),
    image: document.querySelector("#gallery-lightbox-image"),
    count: document.querySelector("#gallery-lightbox-count"),
    zoom: document.querySelector("#gallery-lightbox-zoom"),
    close: document.querySelector("#gallery-lightbox-close"),
    prev: document.querySelector("#gallery-lightbox-prev"),
    next: document.querySelector("#gallery-lightbox-next"),
    title: document.querySelector("#gallery-lightbox-title"),
    meta: document.querySelector("#gallery-lightbox-meta"),
    comment: document.querySelector("#gallery-lightbox-comment"),
    list: [],
    index: 0,
    trigger: null,
  };

  function setZoom(zoomed) {
    lb.dialog.classList.toggle("is-zoomed", zoomed);
    lb.zoom.setAttribute("aria-pressed", String(zoomed));
    lb.zoom.textContent = zoomed ? "画面に合わせる" : "原寸で見る";
    if (zoomed) {
      // 拡大したら画像の中央から見せる
      lb.stage.scrollLeft = (lb.stage.scrollWidth - lb.stage.clientWidth) / 2;
      lb.stage.scrollTop = (lb.stage.scrollHeight - lb.stage.clientHeight) / 2;
    }
  }

  // 画面に収まっている（原寸の方が小さい）ときは「原寸で見る」を出さない
  function updateZoomAvailability() {
    if (lb.dialog.classList.contains("is-zoomed")) {
      return;
    }
    const canZoom =
      lb.image.naturalWidth > lb.image.clientWidth + 1 ||
      lb.image.naturalHeight > lb.image.clientHeight + 1;
    lb.zoom.hidden = !canZoom;
    lb.dialog.classList.toggle("can-zoom", canZoom);
  }

  function showItem(index) {
    const total = lb.list.length;
    lb.index = (index + total) % total;
    const work = lb.list[lb.index];

    setZoom(false);
    lb.zoom.hidden = true;
    lb.dialog.classList.remove("can-zoom");
    lb.image.alt = work.alt || work.title || "作品";
    lb.image.src = SITE_ROOT + work.image;
    if (lb.image.complete) {
      updateZoomAvailability();
    }

    lb.title.textContent = work.title || "作品の拡大表示";
    const meta = metaText(work);
    lb.meta.textContent = meta;
    lb.meta.hidden = !meta;
    lb.comment.textContent = work.comment || "";
    lb.comment.hidden = !work.comment;

    lb.count.textContent = total > 1 ? lb.index + 1 + " / " + total : "";
    lb.prev.hidden = total < 2;
    lb.next.hidden = total < 2;
  }

  function openLightbox(list, index, trigger) {
    if (!lb.dialog || typeof lb.dialog.showModal !== "function") {
      // <dialog> 非対応の古いブラウザでは画像そのものを開く
      location.href = SITE_ROOT + list[index].image;
      return;
    }
    lb.list = list;
    lb.trigger = trigger;
    showItem(index);
    document.documentElement.classList.add("gallery-is-locked");
    lb.dialog.showModal();
    lb.close.focus();
  }

  if (lb.dialog) {
    lb.image.addEventListener("load", updateZoomAvailability);
    window.addEventListener("resize", () => {
      if (lb.dialog.open) {
        updateZoomAvailability();
      }
    });

    lb.zoom.addEventListener("click", () => setZoom(!lb.dialog.classList.contains("is-zoomed")));
    lb.close.addEventListener("click", () => lb.dialog.close());
    lb.prev.addEventListener("click", () => showItem(lb.index - 1));
    lb.next.addEventListener("click", () => showItem(lb.index + 1));

    // 画像クリックで原寸⇔画面に合わせるを切り替え、画像の外側クリックで閉じる
    lb.image.addEventListener("click", () => {
      if (lb.dialog.classList.contains("is-zoomed") || !lb.zoom.hidden) {
        setZoom(!lb.dialog.classList.contains("is-zoomed"));
      }
    });
    lb.stage.addEventListener("click", (event) => {
      if (event.target === lb.stage && !lb.dialog.classList.contains("is-zoomed")) {
        lb.dialog.close();
      }
    });

    lb.dialog.addEventListener("keydown", (event) => {
      if (lb.list.length < 2) {
        return;
      }
      if (event.key === "ArrowLeft") {
        showItem(lb.index - 1);
        event.preventDefault();
      }
      if (event.key === "ArrowRight") {
        showItem(lb.index + 1);
        event.preventDefault();
      }
    });

    // スマホ：画面に合わせた表示のときは左右スワイプで前後の作品へ
    let touchStart = null;
    lb.stage.addEventListener("touchstart", (event) => {
      touchStart = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    lb.stage.addEventListener("touchend", (event) => {
      if (!touchStart || lb.list.length < 2 || lb.dialog.classList.contains("is-zoomed")) {
        return;
      }
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStart.clientX;
      const dy = touch.clientY - touchStart.clientY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        showItem(lb.index + (dx < 0 ? 1 : -1));
      }
      touchStart = null;
    });

    // Escキー・閉じるボタンのどちらで閉じても、スクロールとフォーカスを元に戻す
    lb.dialog.addEventListener("close", () => {
      setZoom(false);
      document.documentElement.classList.remove("gallery-is-locked");
      if (lb.trigger && lb.trigger.isConnected) {
        lb.trigger.focus();
      }
    });
  }

  // ===== 起動 =====
  function themeFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    return visibleThemes().some((theme) => theme.id === id) ? id : null;
  }

  loadPreviewData().then((preview) => {
    const isValid = (work) =>
      work && work.id && work.image && Array.isArray(work.themes) && work.themes.length;
    const published = (Array.isArray(data.works) ? data.works : []).filter(
      (work) => isValid(work) && work.published === true,
    );
    const previewWorks = (preview && Array.isArray(preview.works) ? preview.works : []).filter(isValid);
    const previewIds = new Set(previewWorks.map((work) => work.id));

    // 公開前のテーマ（プレビュー用データ側で定義）は、新しい展示として先頭に並べる
    const previewThemes = (preview && Array.isArray(preview.themes) ? preview.themes : []).filter(
      (theme) => theme && theme.id && theme.label,
    );
    const previewThemeIds = new Set(previewThemes.map((theme) => theme.id));
    themes = previewThemes.concat(themes.filter((theme) => !previewThemeIds.has(theme.id)));

    state.works = published.filter((work) => !previewIds.has(work.id)).concat(previewWorks);
    state.previewIds = previewIds;
    previewNoticeEl.hidden = previewWorks.length === 0;
    state.theme = themeFromHash() || "all";
    render();

    // 「すべて」以外のテーマへのリンク（gallery.html#christmas など）や戻る操作に追従
    window.addEventListener("hashchange", () => {
      const id = themeFromHash();
      if (id && id !== state.theme) {
        state.theme = id;
        render();
      }
    });
  });
})();
