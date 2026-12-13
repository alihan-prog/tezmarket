(() => {
  "use strict";

  /* ============ Supabase ============ */
  const SUPABASE_URL = "https://yjrxsergqnxvprjhvjla.supabase.co";
  const SUPABASE_KEY = "sb_publishable_YzKRMWGm4FCc7jdzRRnceg_UPKLRZNa";
  const sb = window.supabase?.createClient
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;

  /* ============ Constants ============ */
  const MINUTE = 60 * 1000;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;
  const FAVORITES_KEY = "tezmarket:favorites:v1";
  const CONTACT_FALLBACK = "+7 700 000 00 00";
  const PHOTO_BUCKET = "photos";
  const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
  const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
  const CITIES = ["Алматы", "Астана", "Караганда", "Темиртау", "Шымкент"];

  const CATEGORY_META = {
    all: { label: "Все", icon: "grid" },
    electronics: { label: "Электроника", icon: "laptop" },
    auto: { label: "Авто", icon: "car" },
    realty: { label: "Недвижимость", icon: "home" },
    clothing: { label: "Одежда", icon: "shirt" },
    sport: { label: "Хобби и спорт", icon: "dumbbell" }
  };

  const ART = {
    phone:   { from: "#d2f7ec", to: "#f3fcf9", ink: "#087d68", glow: "#62dfbc", icon: "smartphone" },
    laptop:  { from: "#dbeafe", to: "#f4f8ff", ink: "#3863a7", glow: "#93b8f4", icon: "laptop" },
    car:     { from: "#dce8f5", to: "#f5f9fd", ink: "#35638f", glow: "#95bddb", icon: "car" },
    bike:    { from: "#ffe7d2", to: "#fff8f2", ink: "#ad6428", glow: "#f6bc83", icon: "bike" },
    home:    { from: "#f0e6d7", to: "#fbf8f3", ink: "#8b6944", glow: "#d8b78f", icon: "building" },
    jacket:  { from: "#e9e2fb", to: "#f9f6ff", ink: "#6f55b0", glow: "#b7a2ee", icon: "jacket" },
    gamepad: { from: "#e0e3ff", to: "#f6f7ff", ink: "#4c57b4", glow: "#9fa7fb", icon: "gamepad" },
    sneaker: { from: "#ffe4dc", to: "#fff7f4", ink: "#b45b47", glow: "#f6a18b", icon: "sneaker" },
    watch:   { from: "#def1e9", to: "#f6fbf9", ink: "#2f8068", glow: "#83c9b4", icon: "watch" },
    sport:   { from: "#f8efcd", to: "#fdfbf3", ink: "#96761e", glow: "#e4c660", icon: "dumbbell" }
  };

  const VISUAL_BY_CATEGORY = {
    electronics: "phone",
    auto: "car",
    realty: "home",
    clothing: "jacket",
    sport: "sport"
  };

  /* ============ State ============ */
  const state = {
    query: "",
    category: "all",
    city: "all",
    onlyFavorites: false,
    sort: "newest"
  };

  let listings = [];
  let currentUser = null;
  let isLoading = true;
  let loadError = null;
  let authMode = "login";
  let pendingCreate = false;
  let selectedPhoto = null;
  let previewObjectUrl = null;
  let justAddedId = null;
  let emptyAction = null;

  const favoriteIds = loadFavorites();

  /* ============ Storage ============ */
  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable in private browsing; the UI still works for this visit.
    }
  }

  function loadFavorites() {
    const stored = readStorage(FAVORITES_KEY, []);
    return new Set(Array.isArray(stored) ? stored : []);
  }

  function persistFavorites() {
    writeStorage(FAVORITES_KEY, [...favoriteIds]);
  }

  /* ============ Elements ============ */
  const elements = {
    searchBox: document.getElementById("searchBox"),
    searchInput: document.getElementById("searchInput"),
    searchClear: document.getElementById("searchClear"),
    cityPicker: document.getElementById("cityPicker"),
    cityButton: document.getElementById("cityButton"),
    cityButtonText: document.getElementById("cityButtonText"),
    cityMenu: document.getElementById("cityMenu"),
    cityOptions: [...document.querySelectorAll(".city-option")],
    categoryChips: [...document.querySelectorAll(".category-chip")],
    favoritesLink: document.getElementById("favoritesLink"),
    favoriteCount: document.getElementById("favoriteCount"),
    onlyFavoritesToggle: document.getElementById("onlyFavoritesToggle"),
    toolFavoriteCount: document.getElementById("toolFavoriteCount"),
    sortSelect: document.getElementById("sortSelect"),
    resultCount: document.getElementById("resultCount"),
    statListings: document.getElementById("statListings"),
    grid: document.getElementById("productGrid"),
    emptyState: document.getElementById("emptyState"),
    emptyTitle: document.getElementById("emptyTitle"),
    emptyText: document.getElementById("emptyText"),
    emptyReset: document.getElementById("emptyReset"),
    productModal: document.getElementById("productModal"),
    productDetails: document.getElementById("productDetails"),
    createModal: document.getElementById("createModal"),
    createForm: document.getElementById("createForm"),
    adTitle: document.getElementById("adTitle"),
    adPrice: document.getElementById("adPrice"),
    adCategory: document.getElementById("adCategory"),
    adCity: document.getElementById("adCity"),
    adPhone: document.getElementById("adPhone"),
    adDescription: document.getElementById("adDescription"),
    adPhoto: document.getElementById("adPhoto"),
    photoDrop: document.getElementById("photoDrop"),
    photoPreview: document.getElementById("photoPreview"),
    photoPreviewImg: document.getElementById("photoPreviewImg"),
    photoPreviewName: document.getElementById("photoPreviewName"),
    photoPreviewSize: document.getElementById("photoPreviewSize"),
    photoRemove: document.getElementById("photoRemove"),
    descCounter: document.getElementById("descCounter"),
    authSlot: document.getElementById("authSlot"),
    authButton: document.getElementById("authButton"),
    authName: document.getElementById("authName"),
    authInitials: document.getElementById("authInitials"),
    authMenu: document.getElementById("authMenu"),
    authMenuName: document.getElementById("authMenuName"),
    authMenuEmail: document.getElementById("authMenuEmail"),
    authSignOut: document.getElementById("authSignOut"),
    authModal: document.getElementById("authModal"),
    authTitle: document.getElementById("authTitle"),
    authSubtitle: document.getElementById("authSubtitle"),
    authTabLogin: document.getElementById("authTabLogin"),
    authTabSignup: document.getElementById("authTabSignup"),
    authForm: document.getElementById("authForm"),
    authNameField: document.getElementById("authNameField"),
    authNameInput: document.getElementById("authNameInput"),
    authEmail: document.getElementById("authEmail"),
    authPassword: document.getElementById("authPassword"),
    authError: document.getElementById("authError"),
    authSubmit: document.getElementById("authSubmit"),
    toast: document.getElementById("toast"),
    toastText: document.getElementById("toastText"),
    feed: document.getElementById("feed")
  };

  /* ============ Helpers ============ */
  function mapListing(row) {
    return {
      id: row.id,
      title: row.title,
      price: Number(row.price) || 0,
      category: row.category,
      city: row.city,
      createdAt: new Date(row.created_at).getTime(),
      top: Boolean(row.is_top),
      visual: VISUAL_BY_CATEGORY[row.category] || "phone",
      condition: row.condition || "Не указано",
      description: row.description || "",
      image: row.image_url || "",
      imageCredit: row.image_credit || "",
      specs: Array.isArray(row.specs) ? row.specs : [],
      views: Number(row.views) || 0,
      sellerId: row.seller_id || null,
      seller: {
        name: row.seller_name || "Частное лицо",
        phone: row.seller_phone || CONTACT_FALLBACK,
        rating: row.seller_rating ?? "5.0",
        since: row.seller_since ?? "2026",
        verified: Boolean(row.seller_verified)
      }
    };
  }

  function findListing(id) {
    return listings.find((listing) => listing.id === id);
  }

  function upsertListing(item) {
    const index = listings.findIndex((listing) => listing.id === item.id);
    if (index >= 0) listings[index] = item;
    else listings.unshift(item);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatPrice(price) {
    return `${new Intl.NumberFormat("ru-RU").format(Number(price) || 0)} ₸`;
  }

  function plural(number, forms) {
    const n = Math.abs(number) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return forms[2];
    if (n1 > 1 && n1 < 5) return forms[1];
    if (n1 === 1) return forms[0];
    return forms[2];
  }

  function relativeDate(timestamp) {
    const diff = Math.max(0, Date.now() - Number(timestamp));
    if (diff < MINUTE) return "Только что";
    if (diff < HOUR) return `${Math.floor(diff / MINUTE)} мин назад`;
    if (diff < DAY) return `${Math.floor(diff / HOUR)} ч назад`;
    const days = Math.floor(diff / DAY);
    if (days === 1) return "Вчера";
    if (days < 7) return `${days} ${plural(days, ["день", "дня", "дней"])} назад`;
    return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" }).format(new Date(timestamp));
  }

  function getArt(visual) {
    return ART[visual] || ART.phone;
  }

  function artStyles(visual) {
    const art = getArt(visual);
    return `--art-from:${art.from};--art-to:${art.to};--art-ink:${art.ink};--art-glow:${art.glow}`;
  }

  function getCategoryMeta(category) {
    return CATEGORY_META[category] || CATEGORY_META.electronics;
  }

  function getInitials(name) {
    return String(name || "TezMarket")
      .replace(/[^\p{L}\s]/gu, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "TM";
  }

  function firstName(name) {
    return String(name || "друг").trim().split(/\s+/)[0] || "друг";
  }

  function formatBytes(bytes) {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
    return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
  }

  function randomId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
      const random = (Math.random() * 16) | 0;
      const value = char === "x" ? random : (random & 0x3) | 0x8;
      return value.toString(16);
    });
  }

  function describeError(error, fallback = "Что-то пошло не так. Попробуйте ещё раз.") {
    const message = String(error?.message || error || "");
    if (/Invalid login credentials/i.test(message)) return "Неверный email или пароль.";
    if (/Email not confirmed/i.test(message)) return "Сначала подтвердите email по ссылке из письма.";
    if (/User already registered/i.test(message)) return "Этот email уже зарегистрирован — войдите.";
    if (/Password should be at least|password.*6/i.test(message)) return "Пароль должен быть не короче 6 символов.";
    if (/rate limit|too many|security purposes/i.test(message)) return "Слишком много попыток. Подождите минуту и повторите.";
    if (/Failed to fetch|NetworkError|Load failed/i.test(message)) return "Нет связи с сервером. Проверьте интернет.";
    if (/row-level security|permission denied/i.test(message)) return "У вас нет прав на это действие.";
    if (/payload too large|exceeded the maximum/i.test(message)) return "Файл слишком большой.";
    return message || fallback;
  }

  function getVisibleListings() {
    const query = state.query.trim().toLocaleLowerCase("ru-RU");
    return listings.filter((listing) => {
      const matchesQuery = !query || listing.title.toLocaleLowerCase("ru-RU").includes(query);
      const matchesCategory = state.category === "all" || listing.category === state.category;
      const matchesCity = state.city === "all" || listing.city === state.city;
      const matchesFavorite = !state.onlyFavorites || favoriteIds.has(listing.id);
      return matchesQuery && matchesCategory && matchesCity && matchesFavorite;
    }).sort((a, b) => {
      if (state.sort === "cheap") return a.price - b.price;
      if (state.sort === "expensive") return b.price - a.price;
      return b.createdAt - a.createdAt;
    });
  }

  /* ============ Templates ============ */
  function cardTemplate(item, index) {
    const category = getCategoryMeta(item.category);
    const art = getArt(item.visual);
    const isFavorite = favoriteIds.has(item.id);
    const isNewlyAdded = item.id === justAddedId;
    return `
      <article class="product-card${isNewlyAdded ? " is-newly-added" : ""}" style="--i:${index}" aria-label="${escapeHtml(item.title)}">
        <button class="card-hit" type="button" data-open-id="${escapeHtml(item.id)}" aria-label="Подробнее: ${escapeHtml(item.title)}"></button>
        <div class="card-media">
          <div class="card-art${item.image ? " has-photo" : ""}" style="${artStyles(item.visual)}">
            ${item.image
              ? `<img class="card-photo" src="${escapeHtml(item.image)}" alt="" loading="lazy" decoding="async">`
              : `<svg class="icon art-ghost" aria-hidden="true"><use href="#i-${art.icon}"></use></svg>
            <span class="art-tile"><svg class="icon" aria-hidden="true"><use href="#i-${art.icon}"></use></svg></span>`}
            <span class="art-category"><svg class="icon" aria-hidden="true"><use href="#i-${category.icon}"></use></svg>${escapeHtml(category.label)}</span>
          </div>
          ${item.top ? `<span class="badge-top"><svg class="icon" aria-hidden="true"><use href="#i-star"></use></svg>ТОП</span>` : ""}
          <button class="favorite-btn${isFavorite ? " is-active" : ""}" type="button" data-favorite-id="${escapeHtml(item.id)}" aria-pressed="${isFavorite}" aria-label="${isFavorite ? "Убрать из избранного" : "Добавить в избранное"}: ${escapeHtml(item.title)}">
            <svg class="icon" aria-hidden="true"><use href="#i-heart"></use></svg>
          </button>
        </div>
        <div class="card-body">
          <div class="card-price">${formatPrice(item.price)}</div>
          <h3 class="card-title">${escapeHtml(item.title)}</h3>
          <div class="card-meta">
            <svg class="icon" aria-hidden="true"><use href="#i-pin"></use></svg>
            <span class="meta-city">${escapeHtml(item.city)}</span>
            <span class="meta-dot" aria-hidden="true"></span>
            <span class="meta-date">${relativeDate(item.createdAt)}</span>
          </div>
        </div>
      </article>`;
  }

  function skeletonTemplate() {
    const cards = Array.from({ length: 8 }, (_, index) => `
      <article class="product-card skeleton-card" style="--i:${index}" aria-hidden="true">
        <div class="card-media">
          <div class="card-art skeleton-art"></div>
        </div>
        <div class="card-body">
          <div class="skeleton-line skeleton-price"></div>
          <div class="skeleton-line"></div>
          <div class="skeleton-line skeleton-short"></div>
        </div>
      </article>`);
    return cards.join("");
  }

  function detailSpecsTemplate(item) {
    const fallback = [
      ["Состояние", item.condition || "Не указано"],
      ["Категория", getCategoryMeta(item.category).label],
      ["Город", item.city],
      ["Продавец", item.seller?.name || "Частное лицо"]
    ];
    const specs = (Array.isArray(item.specs) && item.specs.length ? item.specs : fallback).slice(0, 6);
    return specs.map(([label, value]) => `
      <div class="detail-spec">
        <span>${escapeHtml(label)}</span>
        <strong title="${escapeHtml(value)}">${escapeHtml(value)}</strong>
      </div>`).join("");
  }

  function productTemplate(item) {
    const category = getCategoryMeta(item.category);
    const art = getArt(item.visual);
    const isFavorite = favoriteIds.has(item.id);
    const isOwner = Boolean(currentUser && item.sellerId && item.sellerId === currentUser.id);
    const seller = item.seller || { name: "Продавец", phone: CONTACT_FALLBACK, rating: 5, since: 2026, verified: false };
    const phone = seller.phone || CONTACT_FALLBACK;
    const phoneHref = String(phone).replace(/[^\d+]/g, "");
    const description = escapeHtml(item.description || "Описание не добавлено.").replace(/\n/g, "<br>");

    return `
      <div class="detail-media">
        <div class="detail-art${item.image ? " has-photo" : ""}" style="${artStyles(item.visual)}">
          ${item.image
            ? `<img class="detail-photo" src="${escapeHtml(item.image)}" alt="">`
            : `<svg class="icon art-ghost" aria-hidden="true"><use href="#i-${art.icon}"></use></svg>
          <span class="art-tile"><svg class="icon" aria-hidden="true"><use href="#i-${art.icon}"></use></svg></span>`}
          <span class="art-category"><svg class="icon" aria-hidden="true"><use href="#i-${category.icon}"></use></svg>${escapeHtml(category.label)}</span>
          ${item.top ? `<span class="badge-top"><svg class="icon" aria-hidden="true"><use href="#i-star"></use></svg>ТОП</span>` : ""}
        </div>
        <div class="detail-art-note">
          <svg class="icon" aria-hidden="true"><use href="#i-${item.image ? "camera" : "eye"}"></use></svg>
          ${item.image ? `Фото: ${escapeHtml(item.imageCredit || "автора объявления")}` : "Стилизованное изображение категории"}
        </div>
      </div>
      <div class="detail-info">
        <div class="detail-topline">
          <span class="detail-category"><svg class="icon" aria-hidden="true"><use href="#i-${category.icon}"></use></svg>${escapeHtml(category.label)}</span>
          <span class="detail-date">${relativeDate(item.createdAt)}</span>
        </div>
        <h2 id="productModalTitle">${escapeHtml(item.title)}</h2>
        <div class="detail-price-row">
          <div class="detail-price">${formatPrice(item.price)}</div>
          <button class="detail-favorite${isFavorite ? " is-active" : ""}" type="button" data-detail-favorite="${escapeHtml(item.id)}" aria-pressed="${isFavorite}">
            <svg class="icon" aria-hidden="true"><use href="#i-heart"></use></svg>
            <span>${isFavorite ? "В избранном" : "В избранное"}</span>
          </button>
        </div>
        <div class="detail-meta">
          <span class="detail-meta-item"><svg class="icon" aria-hidden="true"><use href="#i-pin"></use></svg>${escapeHtml(item.city)}</span>
          <span class="detail-meta-item"><svg class="icon" aria-hidden="true"><use href="#i-clock"></use></svg>${relativeDate(item.createdAt)}</span>
          <span class="detail-meta-item"><svg class="icon" aria-hidden="true"><use href="#i-eye"></use></svg>${Number(item.views || 0).toLocaleString("ru-RU")} просмотров</span>
        </div>
        <p class="detail-description">${description}</p>
        <div class="detail-specs">${detailSpecsTemplate(item)}</div>
        <div class="seller-card">
          <span class="seller-avatar">${escapeHtml(getInitials(seller.name))}</span>
          <div class="seller-body">
            <div class="seller-name">${escapeHtml(seller.name)}${seller.verified ? `<svg class="icon verified-icon" aria-hidden="true"><use href="#i-shield"></use></svg>` : ""}</div>
            <div class="seller-sub"><svg class="icon" aria-hidden="true"><use href="#i-star"></use></svg>${escapeHtml(seller.rating ?? "5.0")} · на TezMarket с ${escapeHtml(seller.since ?? "2026")}</div>
          </div>
          ${seller.verified ? `<span class="verified-pill">Проверен</span>` : ""}
        </div>
        <button class="btn btn-primary phone-button" type="button" data-phone-toggle aria-expanded="false">
          <svg class="icon" aria-hidden="true"><use href="#i-phone"></use></svg>
          <span>Показать телефон</span>
        </button>
        <div class="phone-reveal">
          <a href="tel:${escapeHtml(phoneHref)}">${escapeHtml(phone)}</a>
          <span>Нажмите на номер, чтобы позвонить</span>
        </div>
        ${isOwner ? `<button class="btn btn-danger detail-delete" type="button" data-delete-listing="${escapeHtml(item.id)}">
          <svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>
          Удалить объявление
        </button>` : ""}
        <p class="detail-safety"><svg class="icon" aria-hidden="true"><use href="#i-shield"></use></svg>Не переводите предоплату до личной встречи и проверки товара.</p>
      </div>`;
  }

  /* ============ Render ============ */
  function render() {
    const totalFavorites = [...favoriteIds].filter((id) => findListing(id)).length;
    const isFavoritesView = state.onlyFavorites;

    elements.favoriteCount.textContent = totalFavorites;
    elements.toolFavoriteCount.textContent = totalFavorites;
    elements.searchBox.classList.toggle("has-value", state.query.length > 0);
    elements.statListings.textContent = isLoading || loadError ? "—" : String(listings.length);

    elements.categoryChips.forEach((chip) => {
      const active = chip.dataset.category === state.category;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });

    elements.cityOptions.forEach((option) => {
      option.setAttribute("aria-selected", String(option.dataset.city === state.city));
    });
    elements.cityButtonText.textContent = state.city === "all" ? "Все города" : state.city;

    elements.favoritesLink.classList.toggle("is-active", isFavoritesView);
    elements.favoritesLink.setAttribute("aria-pressed", String(isFavoritesView));
    elements.onlyFavoritesToggle.classList.toggle("is-active", isFavoritesView);
    elements.onlyFavoritesToggle.setAttribute("aria-pressed", String(isFavoritesView));

    if (isLoading) {
      elements.grid.innerHTML = skeletonTemplate();
      elements.grid.hidden = false;
      elements.grid.setAttribute("aria-busy", "true");
      elements.emptyState.hidden = true;
      elements.resultCount.textContent = "…";
      return;
    }

    elements.grid.setAttribute("aria-busy", "false");

    if (loadError) {
      elements.grid.innerHTML = "";
      elements.grid.hidden = true;
      elements.emptyState.hidden = false;
      elements.resultCount.textContent = "0";
      elements.emptyTitle.textContent = "Не удалось загрузить объявления";
      elements.emptyText.textContent = "Похоже, пропала связь с сервером. Проверьте интернет и попробуйте ещё раз.";
      elements.emptyReset.textContent = "Повторить";
      emptyAction = () => loadListings();
      return;
    }

    const visible = getVisibleListings();
    elements.grid.innerHTML = visible.map((item, index) => cardTemplate(item, index)).join("");
    elements.grid.hidden = visible.length === 0;
    elements.emptyState.hidden = visible.length > 0;
    elements.resultCount.textContent = visible.length;

    if (visible.length === 0) {
      emptyAction = resetFilters;
      if (isFavoritesView && totalFavorites === 0) {
        elements.emptyTitle.textContent = "В избранном пока пусто";
        elements.emptyText.textContent = "Нажимайте на сердечко у понравившихся товаров — они появятся здесь.";
        elements.emptyReset.textContent = "Смотреть все объявления";
      } else {
        elements.emptyTitle.textContent = "Ничего не найдено";
        elements.emptyText.textContent = "Попробуйте изменить запрос, выбрать другой город или категорию.";
        elements.emptyReset.textContent = "Сбросить фильтры";
      }
    }

    justAddedId = null;
  }

  function renderAuth() {
    const authed = Boolean(currentUser);
    elements.authButton.classList.toggle("is-authed", authed);
    elements.authButton.setAttribute("aria-label", authed ? `Аккаунт: ${currentUser.name}` : "Войти в аккаунт");
    elements.authName.textContent = authed ? firstName(currentUser.name) : "Войти";
    elements.authInitials.textContent = authed ? getInitials(currentUser.name) : "";
    elements.authMenuName.textContent = authed ? currentUser.name : "";
    elements.authMenuEmail.textContent = authed ? currentUser.email : "";
    if (!authed) setAuthMenu(false);
  }

  /* ============ UI feedback ============ */
  let toastTimer = null;
  function showToast(message, type = "success") {
    clearTimeout(toastTimer);
    elements.toastText.textContent = message;
    elements.toast.classList.toggle("is-error", type === "error");
    elements.toast.classList.add("is-visible");
    toastTimer = setTimeout(() => elements.toast.classList.remove("is-visible"), 3200);
  }

  /* ============ Modals ============ */
  let lastFocusedElement = null;
  let modalHideTimer = null;

  function getOpenModal() {
    return document.querySelector(".modal.is-open");
  }

  function openModal(modal, focusSelector = ".modal-close") {
    if (!modal) return;
    setCityMenu(false);
    setAuthMenu(false);
    lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    requestAnimationFrame(() => {
      modal.classList.add("is-open");
      window.setTimeout(() => {
        const focusTarget = modal.querySelector(focusSelector) || modal.querySelector(".modal-close");
        if (focusTarget) focusTarget.focus({ preventScroll: true });
      }, 90);
    });
  }

  function closeModal(modal) {
    if (!modal) return;
    clearTimeout(modalHideTimer);
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocusedElement && document.contains(lastFocusedElement)) {
      lastFocusedElement.focus({ preventScroll: true });
    }
    modalHideTimer = setTimeout(() => {
      if (!modal.classList.contains("is-open")) modal.hidden = true;
    }, 260);
  }

  function openProduct(id) {
    const item = findListing(id);
    if (!item) return;
    const isOwner = Boolean(currentUser && item.sellerId && item.sellerId === currentUser.id);
    if (!isOwner) {
      item.views += 1;
      if (sb) sb.rpc("increment_listing_views", { p_id: id }).then(() => {}, () => {});
    }
    elements.productDetails.innerHTML = productTemplate(item);
    elements.productDetails.scrollTop = 0;
    openModal(elements.productModal);
  }

  function syncDetailFavorite(id) {
    const detailFavorite = elements.productDetails.querySelector("[data-detail-favorite]");
    if (!detailFavorite || detailFavorite.dataset.detailFavorite !== id) return;
    const active = favoriteIds.has(id);
    detailFavorite.classList.toggle("is-active", active);
    detailFavorite.setAttribute("aria-pressed", String(active));
    const label = detailFavorite.querySelector("span");
    if (label) label.textContent = active ? "В избранном" : "В избранное";
  }

  function toggleFavorite(id, announce = true) {
    const item = findListing(id);
    if (!item) return;
    let isAdded = false;
    if (favoriteIds.has(id)) {
      favoriteIds.delete(id);
    } else {
      favoriteIds.add(id);
      isAdded = true;
    }
    persistFavorites();
    render();
    syncDetailFavorite(id);
    if (announce) {
      showToast(isAdded ? "Добавлено в избранное" : "Удалено из избранного");
    }
  }

  /* ============ Data ============ */
  async function loadListings() {
    if (!sb) {
      isLoading = false;
      loadError = new Error("Supabase недоступен");
      render();
      return;
    }
    isLoading = true;
    loadError = null;
    render();

    const { data, error } = await sb
      .from("listings")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    isLoading = false;
    if (error) {
      loadError = error;
      render();
      return;
    }

    listings = (data || []).map(mapListing);
    pruneFavorites();
    render();
  }

  function pruneFavorites() {
    const ids = new Set(listings.map((listing) => listing.id));
    let changed = false;
    favoriteIds.forEach((id) => {
      if (!ids.has(id)) {
        favoriteIds.delete(id);
        changed = true;
      }
    });
    if (changed) persistFavorites();
  }

  function subscribeToListings() {
    if (!sb) return;
    sb.channel("public:listings")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "listings" }, (payload) => {
        if (!payload.new?.id) return;
        upsertListing(mapListing(payload.new));
        render();
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "listings" }, (payload) => {
        const id = payload.old?.id;
        if (!id) return;
        listings = listings.filter((listing) => listing.id !== id);
        favoriteIds.delete(id);
        persistFavorites();
        render();
      })
      .subscribe();
  }

  async function deleteListing(id) {
    const item = findListing(id);
    if (!item) return;
    if (!currentUser || item.sellerId !== currentUser.id) {
      showToast("Это объявление принадлежит другому продавцу", "error");
      return;
    }
    if (!window.confirm("Удалить объявление? Это действие нельзя отменить.")) return;

    const { error } = await sb.from("listings").delete().eq("id", id);
    if (error) {
      showToast(describeError(error, "Не удалось удалить объявление"), "error");
      return;
    }

    const marker = `/storage/v1/object/public/${PHOTO_BUCKET}/`;
    if (item.image && item.image.includes(marker)) {
      const path = item.image.split(marker)[1];
      if (path) sb.storage.from(PHOTO_BUCKET).remove([path]).then(() => {}, () => {});
    }

    listings = listings.filter((listing) => listing.id !== id);
    favoriteIds.delete(id);
    persistFavorites();
    closeModal(elements.productModal);
    render();
    showToast("Объявление удалено");
  }

  /* ============ Auth ============ */
  async function loadSession() {
    if (!sb) return;
    const { data } = await sb.auth.getSession();
    await applySession(data.session);
    sb.auth.onAuthStateChange((_event, session) => {
      // Supabase recommends deferring client calls made from this callback.
      window.setTimeout(() => applySession(session), 0);
    });
  }

  async function applySession(session) {
    if (!session?.user) {
      currentUser = null;
      renderAuth();
      render();
      return;
    }
    const user = session.user;
    let name = user.user_metadata?.name || user.email?.split("@")[0] || "Пользователь";
    if (sb) {
      const { data } = await sb.from("profiles").select("name").eq("id", user.id).maybeSingle();
      if (data?.name) name = data.name;
    }
    currentUser = { id: user.id, email: user.email, name };
    renderAuth();
    render();
  }

  function setAuthMenu(open) {
    elements.authMenu.hidden = !open;
    elements.authButton.setAttribute("aria-expanded", String(open));
  }

  function showAuthError(message) {
    elements.authError.textContent = message;
    elements.authError.hidden = false;
  }

  function hideAuthError() {
    elements.authError.hidden = true;
    elements.authError.textContent = "";
  }

  function setAuthMode(mode) {
    authMode = mode === "signup" ? "signup" : "login";
    const isSignup = authMode === "signup";
    elements.authTabLogin.classList.toggle("is-active", !isSignup);
    elements.authTabSignup.classList.toggle("is-active", isSignup);
    elements.authTabLogin.setAttribute("aria-selected", String(!isSignup));
    elements.authTabSignup.setAttribute("aria-selected", String(isSignup));
    elements.authNameField.hidden = !isSignup;
    elements.authTitle.textContent = isSignup ? "Регистрация в TezMarket" : "Вход в TezMarket";
    elements.authSubtitle.textContent = isSignup
      ? "Создайте аккаунт за несколько секунд."
      : "Войдите, чтобы публиковать объявления.";
    elements.authSubmit.textContent = isSignup ? "Создать аккаунт" : "Войти";
    elements.authPassword.autocomplete = isSignup ? "new-password" : "current-password";
    hideAuthError();
  }

  function openAuthModal(mode = "login", note = "") {
    setAuthMode(mode);
    if (note) elements.authSubtitle.textContent = note;
    elements.authForm.reset();
    openModal(elements.authModal, "#authEmail");
  }

  async function submitAuth(event) {
    event.preventDefault();
    hideAuthError();

    const email = elements.authEmail.value.trim();
    const password = elements.authPassword.value;
    const name = elements.authNameInput.value.trim();

    if (!email || !password) {
      showAuthError("Введите email и пароль.");
      return;
    }
    if (password.length < 6) {
      showAuthError("Пароль должен быть не короче 6 символов.");
      return;
    }

    const label = elements.authSubmit.textContent;
    elements.authSubmit.disabled = true;
    elements.authSubmit.textContent = authMode === "login" ? "Входим…" : "Создаём аккаунт…";

    try {
      if (!sb) throw new Error("Нет связи с сервером. Обновите страницу.");

      if (authMode === "login") {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await applySession(data.session);
        closeModal(elements.authModal);
        elements.authForm.reset();
        showToast(`С возвращением, ${firstName(currentUser?.name)}!`);
      } else {
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: { data: { name: name || email.split("@")[0] } }
        });
        if (error) throw error;

        let session = data.session;
        if (!session) {
          const signIn = await sb.auth.signInWithPassword({ email, password });
          if (signIn.error) {
            showAuthError("Аккаунт создан. Подтвердите email по ссылке из письма, затем войдите.");
            return;
          }
          session = signIn.data.session;
        }

        await applySession(session);
        closeModal(elements.authModal);
        elements.authForm.reset();
        showToast("Аккаунт создан — добро пожаловать!");
      }

      if (pendingCreate) {
        pendingCreate = false;
        window.setTimeout(openCreateModal, 320);
      }
    } catch (error) {
      showAuthError(describeError(error));
    } finally {
      elements.authSubmit.disabled = false;
      elements.authSubmit.textContent = label;
    }
  }

  async function signOut() {
    setAuthMenu(false);
    if (!sb) return;
    const { error } = await sb.auth.signOut();
    if (error) {
      showToast(describeError(error), "error");
      return;
    }
    showToast("Вы вышли из аккаунта");
  }

  /* ============ City dropdown ============ */
  function setCityMenu(open, focusSelected = false) {
    elements.cityPicker.classList.toggle("is-open", open);
    elements.cityButton.setAttribute("aria-expanded", String(open));
    elements.cityMenu.setAttribute("aria-hidden", String(!open));
    if (open && focusSelected) {
      const selected = elements.cityOptions.find((option) => option.getAttribute("aria-selected") === "true");
      requestAnimationFrame(() => (selected || elements.cityOptions[0])?.focus());
    }
  }

  function setCity(city, shouldScroll = false) {
    state.city = city === "all" || CITIES.includes(city) ? city : "all";
    setCityMenu(false);
    render();
    if (shouldScroll) {
      elements.feed.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ============ Filters ============ */
  function toggleFavoritesView(force, shouldScroll = false) {
    state.onlyFavorites = typeof force === "boolean" ? force : !state.onlyFavorites;
    render();
    if (shouldScroll) {
      elements.feed.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function resetFilters() {
    state.query = "";
    state.category = "all";
    state.city = "all";
    state.onlyFavorites = false;
    state.sort = "newest";
    elements.searchInput.value = "";
    elements.sortSelect.value = "newest";
    render();
  }

  /* ============ Listing form ============ */
  function updateDescriptionCounter() {
    elements.descCounter.textContent = `${elements.adDescription.value.length} / 600`;
  }

  function formatPriceInput() {
    const digits = elements.adPrice.value.replace(/\D/g, "").slice(0, 10);
    elements.adPrice.value = digits ? Number(digits).toLocaleString("ru-RU") : "";
  }

  function updatePhotoPreview(file) {
    selectedPhoto = file;
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = URL.createObjectURL(file);
    elements.photoPreviewImg.src = previewObjectUrl;
    elements.photoPreviewName.textContent = file.name;
    elements.photoPreviewSize.textContent = formatBytes(file.size);
    elements.photoPreview.hidden = false;
    elements.photoDrop.closest(".photo-field").classList.add("has-file");
  }

  function clearPhoto() {
    selectedPhoto = null;
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
    elements.photoPreviewImg.removeAttribute("src");
    elements.photoPreviewName.textContent = "";
    elements.photoPreviewSize.textContent = "";
    elements.photoPreview.hidden = true;
    elements.adPhoto.value = "";
    elements.photoDrop.closest(".photo-field").classList.remove("has-file");
  }

  function onPhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!PHOTO_TYPES.includes(file.type)) {
      showToast("Можно загрузить JPEG, PNG или WebP", "error");
      clearPhoto();
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      showToast("Фото больше 5 МБ — выберите файл поменьше", "error");
      clearPhoto();
      return;
    }

    updatePhotoPreview(file);
  }

  async function uploadPhoto(file) {
    const extension = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${currentUser.id}/${randomId()}.${extension}`;
    const { error } = await sb.storage.from(PHOTO_BUCKET).upload(path, file, {
      cacheControl: "31536000",
      contentType: file.type,
      upsert: false
    });
    if (error) throw error;
    const { data } = sb.storage.from(PHOTO_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  function openCreateModal() {
    if (state.city !== "all") elements.adCity.value = state.city;
    openModal(elements.createModal, "#adTitle");
  }

  function requestCreate() {
    if (!currentUser) {
      pendingCreate = true;
      openAuthModal("login", "Войдите или зарегистрируйтесь — и сразу сможете подать объявление.");
      return;
    }
    openCreateModal();
  }

  async function createListing(event) {
    event.preventDefault();

    if (!elements.createForm.checkValidity()) {
      elements.createForm.reportValidity();
      return;
    }

    if (!currentUser) {
      pendingCreate = true;
      closeModal(elements.createModal);
      openAuthModal("login", "Войдите или зарегистрируйтесь, чтобы опубликовать объявление.");
      return;
    }

    const title = elements.adTitle.value.trim();
    const price = Number(elements.adPrice.value.replace(/\D/g, ""));
    const category = elements.adCategory.value;
    const city = elements.adCity.value;
    const phone = elements.adPhone.value.trim();
    const description = elements.adDescription.value.trim();

    if (title.length < 3 || !price || price < 1 || !category || !city || description.length < 15) {
      showToast("Проверьте название, цену и описание объявления", "error");
      return;
    }

    const submitButton = elements.createForm.querySelector('button[type="submit"]');
    const submitLabel = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.textContent = "Публикуем…";

    try {
      if (!sb) throw new Error("Нет связи с сервером. Обновите страницу.");

      let imageUrl = null;
      if (selectedPhoto) imageUrl = await uploadPhoto(selectedPhoto);

      const { data, error } = await sb.from("listings").insert({
        title,
        price,
        category,
        city,
        description,
        condition: "Новое",
        image_url: imageUrl,
        seller_phone: phone || CONTACT_FALLBACK,
        specs: [
          ["Состояние", "Новое"],
          ["Категория", getCategoryMeta(category).label],
          ["Город", city],
          ["Продавец", currentUser.name]
        ]
      }).select("*").single();

      if (error) throw error;

      upsertListing(mapListing(data));

      state.query = "";
      state.category = "all";
      state.city = "all";
      state.onlyFavorites = false;
      state.sort = "newest";
      elements.searchInput.value = "";
      elements.sortSelect.value = "newest";
      justAddedId = data.id;
      render();

      elements.createForm.reset();
      clearPhoto();
      updateDescriptionCounter();
      closeModal(elements.createModal);
      showToast("Объявление опубликовано — его видят все пользователи");

      window.setTimeout(() => {
        elements.feed.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 280);
    } catch (error) {
      showToast(describeError(error, "Не удалось опубликовать объявление"), "error");
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = submitLabel;
    }
  }

  /* ============ Event listeners ============ */
  function bindEvents() {
    elements.searchInput.addEventListener("input", (event) => {
      state.query = event.target.value;
      render();
    });

    elements.searchClear.addEventListener("click", () => {
      state.query = "";
      elements.searchInput.value = "";
      elements.searchInput.focus();
      render();
    });

    elements.categoryChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.category = chip.dataset.category || "all";
        render();
      });
    });

    elements.sortSelect.addEventListener("change", (event) => {
      state.sort = event.target.value;
      render();
    });

    elements.cityButton.addEventListener("click", () => {
      setCityMenu(!elements.cityPicker.classList.contains("is-open"));
    });

    elements.cityButton.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setCityMenu(true, true);
      }
    });

    elements.cityMenu.addEventListener("keydown", (event) => {
      const options = elements.cityOptions;
      const currentIndex = options.indexOf(document.activeElement);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const direction = event.key === "ArrowDown" ? 1 : -1;
        const nextIndex = (currentIndex + direction + options.length) % options.length;
        options[nextIndex].focus();
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setCityMenu(false);
        elements.cityButton.focus();
      }
    });

    elements.cityOptions.forEach((option) => {
      option.addEventListener("click", () => {
        setCity(option.dataset.city || "all");
        elements.cityButton.focus();
      });
    });

    elements.favoritesLink.addEventListener("click", () => {
      toggleFavoritesView(undefined, true);
    });

    elements.onlyFavoritesToggle.addEventListener("click", () => {
      toggleFavoritesView();
    });

    elements.emptyReset.addEventListener("click", () => {
      if (typeof emptyAction === "function") emptyAction();
      else resetFilters();
    });

    elements.grid.addEventListener("click", (event) => {
      const favoriteButton = event.target.closest("[data-favorite-id]");
      if (favoriteButton) {
        event.preventDefault();
        toggleFavorite(favoriteButton.dataset.favoriteId);
        return;
      }
      const openButton = event.target.closest("[data-open-id]");
      if (openButton) openProduct(openButton.dataset.openId);
    });

    elements.productDetails.addEventListener("click", (event) => {
      const detailFavorite = event.target.closest("[data-detail-favorite]");
      if (detailFavorite) {
        toggleFavorite(detailFavorite.dataset.detailFavorite, false);
        return;
      }

      const deleteButton = event.target.closest("[data-delete-listing]");
      if (deleteButton) {
        deleteListing(deleteButton.dataset.deleteListing);
        return;
      }

      const phoneButton = event.target.closest("[data-phone-toggle]");
      if (phoneButton) {
        const reveal = elements.productDetails.querySelector(".phone-reveal");
        if (!reveal) return;
        const isOpen = !reveal.classList.contains("is-open");
        reveal.classList.toggle("is-open", isOpen);
        phoneButton.setAttribute("aria-expanded", String(isOpen));
        const label = phoneButton.querySelector("span");
        if (label) label.textContent = isOpen ? "Скрыть телефон" : "Показать телефон";
      }
    });

    document.querySelectorAll("[data-open-create]").forEach((button) => {
      button.addEventListener("click", requestCreate);
    });

    document.querySelectorAll(".modal").forEach((modal) => {
      modal.addEventListener("click", (event) => {
        if (event.target.closest("[data-close-modal]")) closeModal(modal);
      });
    });

    document.querySelectorAll("[data-footer-city]").forEach((button) => {
      button.addEventListener("click", () => {
        setCity(button.dataset.footerCity || "all", true);
      });
    });

    elements.adPrice.addEventListener("input", formatPriceInput);
    elements.adDescription.addEventListener("input", updateDescriptionCounter);
    elements.adPhoto.addEventListener("change", onPhotoChange);
    elements.photoRemove.addEventListener("click", clearPhoto);
    elements.createForm.addEventListener("submit", createListing);

    elements.authButton.addEventListener("click", () => {
      if (!currentUser) {
        openAuthModal("login");
        return;
      }
      setAuthMenu(elements.authMenu.hidden);
    });

    elements.authTabLogin.addEventListener("click", () => setAuthMode("login"));
    elements.authTabSignup.addEventListener("click", () => setAuthMode("signup"));
    elements.authForm.addEventListener("submit", submitAuth);
    elements.authSignOut.addEventListener("click", signOut);

    document.addEventListener("click", (event) => {
      if (!elements.cityPicker.contains(event.target)) setCityMenu(false);
      if (!elements.authSlot.contains(event.target)) setAuthMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      const activeModal = getOpenModal();

      if (event.key === "Escape") {
        if (!elements.authMenu.hidden) {
          setAuthMenu(false);
          return;
        }
        if (elements.cityPicker.classList.contains("is-open")) {
          setCityMenu(false);
          elements.cityButton.focus();
          return;
        }
        if (activeModal) {
          event.preventDefault();
          closeModal(activeModal);
          return;
        }
      }

      if (activeModal && event.key === "Tab") {
        const focusable = [...activeModal.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )].filter((element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden");

        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }

      if (event.key === "/" && !activeModal) {
        const tag = document.activeElement?.tagName;
        const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable;
        if (!isTyping) {
          event.preventDefault();
          elements.searchInput.focus();
        }
      }
    });
  }

  /* ============ Init ============ */
  function init() {
    updateDescriptionCounter();
    bindEvents();
    renderAuth();
    render();
    loadSession();
    loadListings();
    subscribeToListings();
  }

  init();
})();
