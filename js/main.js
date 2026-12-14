/**
 * Hair Salon RICHE 共通インタラクションスクリプト
 * - ヘッダーのスクロール状態切り替え
 * - モバイルドロワーメニュー制御
 * - スクロール時の要素フェードイン表示（IntersectionObserver）
 * - 予約モーダル / ニュース詳細モーダル / ギャラリーライトボックス制御
 */

document.addEventListener("DOMContentLoaded", () => {
  initHeaderScroll();
  initMobileDrawer();
  initScrollReveal();
  initReserveModal();
  initNewsModal();
  initGalleryLightbox();
});

/**
 * スクロール位置に応じてヘッダーの背景を切り替える
 * （トップページの透過ヘッダーをスクロール後に白背景へ変更）
 */
function initHeaderScroll() {
  const header = document.querySelector(".site-header--transparent");
  if (!header) return;

  const updateHeader = () => {
    if (window.scrollY > 60) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

/**
 * スマートフォン用ハンバーガーメニュー・ドロワーの開閉制御
 */
function initMobileDrawer() {
  const toggleBtn = document.querySelector(".menu-toggle");
  const drawer = document.querySelector(".mobile-drawer");
  if (!toggleBtn || !drawer) return;

  const closeDrawer = () => {
    toggleBtn.classList.remove("is-open");
    drawer.classList.remove("is-open");
    toggleBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("is-modal-open");
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = drawer.classList.toggle("is-open");
    toggleBtn.classList.toggle("is-open", isOpen);
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("is-modal-open", isOpen);
  });

  // ドロワー内のリンクやボタン押下時にメニューを閉じる
  drawer.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("click", closeDrawer);
  });
}

/**
 * 画面内に入った .reveal 要素を優雅にフェードイン表示する
 */
function initScrollReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (targets.length === 0) return;

  // IntersectionObserver 非対応環境向けのフォールバック
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  targets.forEach((el) => observer.observe(el));
}

/**
 * Web予約モーダルの開閉およびフォーム送信デモ処理
 */
function initReserveModal() {
  const modal = document.getElementById("reserveModal");
  const openButtons = document.querySelectorAll("[data-open-reserve]");
  if (!modal || openButtons.length === 0) return;

  const form = modal.querySelector("#reserveForm");
  const formBody = modal.querySelector("#reserveFormBody");
  const resultBody = modal.querySelector("#reserveResultBody");
  const closeButtons = modal.querySelectorAll("[data-close-modal]");

  const openModal = (presetMenu) => {
    if (formBody && resultBody) {
      formBody.hidden = false;
      resultBody.hidden = true;
    }
    // クーポンや特定メニューからの起動時に希望メニュー欄を事前選択する
    const menuSelect = modal.querySelector("#reserveMenu");
    if (menuSelect && presetMenu) {
      menuSelect.value = presetMenu;
    }
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-modal-open");
  };

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-modal-open");
  };

  openButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = btn.getAttribute("data-preset-menu") || "";
      openModal(preset);
    });
  });

  closeButtons.forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (formBody && resultBody) {
        formBody.hidden = true;
        resultBody.hidden = false;
      }
      form.reset();
    });
  }
}

/**
 * お知らせ・新着情報の詳細プレビューモーダル制御
 */
function initNewsModal() {
  const modal = document.getElementById("newsModal");
  const triggers = document.querySelectorAll("[data-news-item]");
  if (!modal || triggers.length === 0) return;

  const dateEl = modal.querySelector("#newsModalDate");
  const catEl = modal.querySelector("#newsModalCat");
  const titleEl = modal.querySelector("#newsModalTitle");
  const bodyEl = modal.querySelector("#newsModalBody");
  const closeBtn = modal.querySelector("[data-close-modal]");

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-modal-open");
  };

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (dateEl) dateEl.textContent = btn.dataset.date || "";
      if (catEl) catEl.textContent = btn.dataset.category || "";
      if (titleEl) titleEl.textContent = btn.dataset.title || "";
      if (bodyEl) bodyEl.textContent = btn.dataset.body || "";

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-modal-open");
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
}

/**
 * サロン情報ページのギャラリー拡大表示（ライトボックス）制御
 */
function initGalleryLightbox() {
  const modal = document.getElementById("lightboxModal");
  const cards = document.querySelectorAll("[data-gallery-item]");
  if (!modal || cards.length === 0) return;

  const imgEl = modal.querySelector("#lightboxImg");
  const enEl = modal.querySelector("#lightboxEn");
  const jpEl = modal.querySelector("#lightboxJp");
  const closeBtn = modal.querySelector("[data-close-modal]");

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-modal-open");
  };

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const img = card.querySelector("img");
      if (imgEl && img) {
        imgEl.src = img.src;
        imgEl.alt = img.alt;
      }
      if (enEl) enEl.textContent = card.dataset.en || "";
      if (jpEl) jpEl.textContent = card.dataset.jp || "";

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-modal-open");
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
}
