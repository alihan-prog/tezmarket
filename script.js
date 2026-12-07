(() => {
  "use strict";

  /* ============ Constants ============ */
  const MINUTE = 60 * 1000;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;
  const STORAGE_KEY = "tezmarket:listings:v1";
  const FAVORITES_KEY = "tezmarket:favorites:v1";
  const CONTACT_FALLBACK = "+7 700 000 00 00";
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

  const CATEGORY_ART = {
    electronics: "phone",
    auto: "car",
    realty: "home",
    clothing: "jacket",
    sport: "sport"
  };

  const now = Date.now();

  const DEFAULT_LISTINGS = [
    {
      id: "iphone-15-pro",
      title: "iPhone 15 Pro 256 ГБ, Natural Titanium",
      price: 485000,
      category: "electronics",
      city: "Алматы",
      createdAt: now - 1.5 * HOUR,
      top: true,
      visual: "phone",
      condition: "Как новый",
      description: "iPhone 15 Pro, 256 ГБ, титан Natural Titanium. Аккумулятор 98%, всегда в чехле и с защитным стеклом. Полный комплект: оригинальная коробка, кабель и документы. Без сколов и царапин, Face ID и все функции работают идеально.",
      seller: { name: "Айгерим К.", phone: "+7 701 234 56 78", rating: 4.9, since: 2022, verified: true },
      specs: [["Память", "256 ГБ"], ["Цвет", "Natural Titanium"], ["Аккумулятор", "98%"], ["Комплект", "Полный"]],
      views: 342
    },
    {
      id: "macbook-air-m2",
      title: "MacBook Air 13\" M2, 16 ГБ / 512 ГБ",
      price: 420000,
      category: "electronics",
      city: "Астана",
      createdAt: now - 3.2 * HOUR,
      top: false,
      visual: "laptop",
      condition: "Отличное",
      description: "MacBook Air на чипе M2 в цвете Midnight. 16 ГБ оперативной памяти, 512 ГБ SSD. Использовался для работы, состояние отличное. Батарея держит целый день, клавиатура и экран без дефектов. В комплекте зарядное устройство.",
      seller: { name: "Данияр С.", phone: "+7 702 988 41 20", rating: 5.0, since: 2021, verified: true },
      specs: [["Процессор", "Apple M2"], ["Память", "16 ГБ"], ["Накопитель", "512 ГБ"], ["Батарея", "94%"]],
      views: 208
    },
    {
      id: "toyota-camry-2021",
      title: "Toyota Camry 2.5, 2021 год, полный привод",
      price: 12900000,
      category: "auto",
      city: "Алматы",
      createdAt: now - 4.8 * HOUR,
      top: true,
      visual: "car",
      condition: "Отличное",
      description: "Toyota Camry 2.5 в комплектации Premium. 2021 год, пробег 68 000 км, полный привод, автоматическая коробка. Один владелец, вся история обслуживания у официального дилера. Без ДТП и окрасов, резина в подарок.",
      seller: { name: "Нурлан А.", phone: "+7 777 312 08 55", rating: 4.8, since: 2020, verified: true },
      specs: [["Год", "2021"], ["Пробег", "68 000 км"], ["Двигатель", "2.5 л"], ["Коробка", "Автомат"]],
      views: 1204
    },
    {
      id: "trek-marlin-7",
      title: "Горный велосипед Trek Marlin 7, рама L",
      price: 185000,
      category: "sport",
      city: "Караганда",
      createdAt: now - 2.6 * HOUR,
      top: false,
      visual: "bike",
      condition: "Хорошее",
      description: "Trek Marlin 7, рама размера L, колёса 29\". Обслужен перед продажей: новые тормозные колодки, настроены скорости. Есть косметические следы эксплуатации, на ход не влияют. Отличный вариант для города и лёгкого бездорожья.",
      seller: { name: "Ерасыл Т.", phone: "+7 705 664 19 03", rating: 4.7, since: 2023, verified: false },
      specs: [["Рама", "L"], ["Колёса", "29\""], ["Скорости", "1 × 10"], ["Тормоза", "Гидравлика"]],
      views: 176
    },
    {
      id: "apartment-astana",
      title: "2-комнатная квартира, 68 м², ЖК «Атмосфера»",
      price: 62000000,
      category: "realty",
      city: "Астана",
      createdAt: now - 6.4 * HOUR,
      top: false,
      visual: "home",
      condition: "Новостройка",
      description: "Просторная 2-комнатная квартира в ЖК «Атмосфера». 68 м², 12 этаж, панорамные окна с видом на город. Чистовая отделка, тёплый пол, кухня встроенная. Развитая инфраструктура, закрытый двор и подземный паркинг.",
      seller: { name: "Асель М.", phone: "+7 701 445 77 90", rating: 4.9, since: 2019, verified: true },
      specs: [["Площадь", "68 м²"], ["Этаж", "12 / 20"], ["Комнаты", "2"], ["Отделка", "Чистовая"]],
      views: 890
    },
    {
      id: "north-face-jacket",
      title: "Куртка The North Face, мужская, размер M",
      price: 45000,
      category: "clothing",
      city: "Темиртау",
      createdAt: now - 4.1 * HOUR,
      top: false,
      visual: "jacket",
      condition: "Отличное",
      description: "Оригинальная зимняя куртка The North Face, размер M. Утеплитель 550 fill power, водонепроницаемая ткань. Носилась один сезон, состояние отличное: молнии, манжеты и капюшон без повреждений. Цвет графитовый.",
      seller: { name: "Мадина Ж.", phone: "+7 747 103 26 18", rating: 4.9, since: 2022, verified: true },
      specs: [["Размер", "M"], ["Сезон", "Зима"], ["Цвет", "Графит"], ["Состояние", "Отличное"]],
      views: 94
    },
    {
      id: "playstation-5-slim",
      title: "PlayStation 5 Slim + 2 геймпада и 3 игры",
      price: 210000,
      category: "sport",
      city: "Шымкент",
      createdAt: now - 7.5 * HOUR,
      top: true,
      visual: "gamepad",
      condition: "Как новый",
      description: "PlayStation 5 Slim с дисководом. Куплена 4 месяца назад, играли пару раз. В комплекте два DualSense, три игры на дисках и вертикальная подставка. Полный комплект, коробка, чек. Никаких перегрехов и ремонтов.",
      seller: { name: "Санжар Б.", phone: "+7 708 229 63 41", rating: 4.8, since: 2021, verified: false },
      specs: [["Версия", "Slim, дисковод"], ["Геймпады", "2 × DualSense"], ["Игры", "3 диска"], ["Гарантия", "До 2027"]],
      views: 311
    },
    {
      id: "samsung-s24-ultra",
      title: "Samsung Galaxy S24 Ultra 512 ГБ, Titanium",
      price: 395000,
      category: "electronics",
      city: "Шымкент",
      createdAt: now - 5.7 * HOUR,
      top: false,
      visual: "phone",
      condition: "Отличное",
      description: "Galaxy S24 Ultra 512 ГБ в титановом цвете. Куплен в официальном магазине, состояние отличное. Полный комплект: коробка, кабель, стилус. Защитное стекло наклеено с первого дня, телефон всегда в чехле.",
      seller: { name: "Мадияр Е.", phone: "+7 702 777 12 09", rating: 4.6, since: 2023, verified: false },
      specs: [["Память", "512 ГБ"], ["Цвет", "Titanium Gray"], ["Камера", "200 Мп"], ["Комплект", "Полный"]],
      views: 267
    },
    {
      id: "hyundai-tucson-2020",
      title: "Hyundai Tucson 2.0, 2020 год, 4WD",
      price: 9850000,
      category: "auto",
      city: "Караганда",
      createdAt: now - 1.1 * DAY,
      top: false,
      visual: "car",
      condition: "Хорошее",
      description: "Hyundai Tucson 2.0, 2020 год, полный привод. Пробег 94 000 км, своевременное ТО, два комплекта резины. Автомобиль не участвовал в ДТП, кузов весь в родной краске. Салон чистый, не курили.",
      seller: { name: "Арман К.", phone: "+7 701 800 55 34", rating: 4.7, since: 2020, verified: true },
      specs: [["Год", "2020"], ["Пробег", "94 000 км"], ["Двигатель", "2.0 л"], ["Привод", "Полный"]],
      views: 743
    },
    {
      id: "nike-air-max-90",
      title: "Nike Air Max 90, оригинал, размер 42",
      price: 52000,
      category: "clothing",
      city: "Астана",
      createdAt: now - 1.2 * HOUR,
      top: false,
      visual: "sneaker",
      condition: "Как новые",
      description: "Оригинальные кроссовки Nike Air Max 90, размер 42 EU. Надевались два раза, не подошли по размеру. Коробка в комплекте, чек сохранён. Цвет белый с серыми акцентами, подлинность гарантирую.",
      seller: { name: "Алина Р.", phone: "+7 777 445 09 83", rating: 5.0, since: 2022, verified: true },
      specs: [["Размер", "42 EU"], ["Состояние", "Как новые"], ["Цвет", "White / Grey"], ["Коробка", "Есть"]],
      views: 132
    },
    {
      id: "apple-watch-s9",
      title: "Apple Watch Series 9 45 мм, GPS + Cellular",
      price: 145000,
      category: "electronics",
      city: "Алматы",
      createdAt: now - 1.8 * DAY,
      top: false,
      visual: "watch",
      condition: "Отличное",
      description: "Apple Watch Series 9, 45 мм, алюминий Midnight, GPS + Cellular. Всегда с защитной плёнкой, без царапин. Аккумулятор в отличном состоянии. В комплекте два ремешка: оригинальный спортивный и миланская петля.",
      seller: { name: "Жанна О.", phone: "+7 701 555 32 21", rating: 4.9, since: 2021, verified: true },
      specs: [["Корпус", "45 мм"], ["Связь", "GPS + LTE"], ["Цвет", "Midnight"], ["Ремешки", "2 шт."]],
      views: 198
    },
    {
      id: "kia-k5-2022",
      title: "Kia K5 2.0, 2022 год, 35 000 км",
      price: 11450000,
      category: "auto",
      city: "Темиртау",
      createdAt: now - 2.8 * DAY,
      top: false,
      visual: "car",
      condition: "Отличное",
      description: "Kia K5 2.0, 2022 год, пробег 35 000 км. Максимальная комплектация: панорамная крыша, кожаный салон, камеры 360°. На гарантии у дилера до 2027 года. Без ДТП, один владелец, сервисная книжка на руках.",
      seller: { name: "Тимур И.", phone: "+7 705 771 40 11", rating: 5.0, since: 2018, verified: true },
      specs: [["Год", "2022"], ["Пробег", "35 000 км"], ["Двигатель", "2.0 л"], ["Гарантия", "До 2027"]],
      views: 612
    }
  ];

  /* Демонстрационные фото с открытыми лицензиями (Openverse / Wikimedia Commons).
     Полный список авторов и лицензий — в CREDITS.md. */
  const LISTING_PHOTOS = {
    "iphone-15-pro": { src: "images/iphone.jpg", credit: "IPHONE 15 · Wikimedia Commons · CC BY-SA 4.0" },
    "macbook-air-m2": { src: "images/macbook.jpg", credit: "Image Catalog · CC0" },
    "toyota-camry-2021": { src: "images/camry.jpg", credit: "Stradablog · CC BY 2.0" },
    "trek-marlin-7": { src: "images/bike.jpg", credit: "lydia_shiningbrightly · CC BY 2.0" },
    "apartment-astana": { src: "images/apartment.jpg", credit: "frame.fusion · CC BY 2.0" },
    "north-face-jacket": { src: "images/jacket.jpg", credit: "Eli Duke · CC BY-SA 2.0" },
    "playstation-5-slim": { src: "images/ps5.jpg", credit: "Kyu3 · Wikimedia Commons · CC BY-SA 4.0" },
    "samsung-s24-ultra": { src: "images/samsung.jpg", credit: "TGspot.co.il · CC BY-SA 4.0" },
    "hyundai-tucson-2020": { src: "images/tucson.jpg", credit: "Vauxford · CC BY-SA 4.0" },
    "nike-air-max-90": { src: "images/nike.jpg", credit: "flows_2000 · CC BY-SA 2.0" },
    "apple-watch-s9": { src: "images/watch.jpg", credit: "MIKI Yoshihito · CC BY 2.0" },
    "kia-k5-2022": { src: "images/kia.jpg", credit: "Mr.choppers · CC BY-SA 3.0" }
  };

  /* ============ State ============ */
  const state = {
    query: "",
    category: "all",
    city: "all",
    onlyFavorites: false,
    sort: "newest"
  };

  let addedListings = loadStoredListings();
  const favoriteIds = loadFavorites();
  let justAddedId = null;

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

  function loadStoredListings() {
    const stored = readStorage(STORAGE_KEY, []);
    if (!Array.isArray(stored)) return [];
    return stored.filter((item) => item && item.id && item.title && Number(item.price) > 0)
      .map((item) => ({
        ...item,
        createdAt: Number(item.createdAt) || Date.now(),
        specs: Array.isArray(item.specs) ? item.specs : [],
        seller: item.seller || { name: "Вы", phone: CONTACT_FALLBACK, rating: 5, since: 2026, verified: false }
      }));
  }

  function loadFavorites() {
    const stored = readStorage(FAVORITES_KEY, []);
    return new Set(Array.isArray(stored) ? stored : []);
  }

  function persistAddedListings() {
    writeStorage(STORAGE_KEY, addedListings);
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
    descCounter: document.getElementById("descCounter"),
    toast: document.getElementById("toast"),
    toastText: document.getElementById("toastText"),
    feed: document.getElementById("feed")
  };

  /* ============ Helpers ============ */
  function getAllListings() {
    return [...addedListings, ...DEFAULT_LISTINGS].map((listing) => {
      const photo = LISTING_PHOTOS[listing.id];
      return photo ? { ...listing, image: photo.src, imageCredit: photo.credit } : listing;
    });
  }

  function findListing(id) {
    return getAllListings().find((listing) => listing.id === id);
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
    return ART[visual] || ART[CATEGORY_ART.electronics];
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

  function getVisibleListings() {
    const query = state.query.trim().toLocaleLowerCase("ru-RU");
    return getAllListings().filter((listing) => {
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
          ${item.image ? `Фото: ${escapeHtml(item.imageCredit || "Openverse")}` : "Стилизованное изображение категории"}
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
        <p class="detail-safety"><svg class="icon" aria-hidden="true"><use href="#i-shield"></use></svg>Не переводите предоплату до личной встречи и проверки товара.</p>
      </div>`;
  }

  /* ============ Render ============ */
  function render() {
    const visible = getVisibleListings();
    const totalFavorites = [...favoriteIds].filter((id) => findListing(id)).length;
    const isFavoritesView = state.onlyFavorites;

    elements.grid.innerHTML = visible.map((item, index) => cardTemplate(item, index)).join("");
    elements.grid.hidden = visible.length === 0;
    elements.emptyState.hidden = visible.length > 0;
    elements.resultCount.textContent = visible.length;
    elements.favoriteCount.textContent = totalFavorites;
    elements.toolFavoriteCount.textContent = totalFavorites;
    elements.searchBox.classList.toggle("has-value", state.query.length > 0);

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

    if (visible.length === 0) {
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

  /* ============ UI feedback ============ */
  let toastTimer = null;
  function showToast(message, type = "success") {
    clearTimeout(toastTimer);
    elements.toastText.textContent = message;
    elements.toast.classList.toggle("is-error", type === "error");
    elements.toast.classList.add("is-visible");
    toastTimer = setTimeout(() => elements.toast.classList.remove("is-visible"), 2800);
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

  function createListing(event) {
    event.preventDefault();

    if (!elements.createForm.checkValidity()) {
      elements.createForm.reportValidity();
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

    const newListing = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      price,
      category,
      city,
      createdAt: Date.now(),
      top: false,
      visual: CATEGORY_ART[category] || "phone",
      condition: "Новое",
      description,
      seller: {
        name: "Вы",
        phone: phone || CONTACT_FALLBACK,
        rating: 5.0,
        since: 2026,
        verified: false
      },
      specs: [
        ["Состояние", "Новое"],
        ["Категория", getCategoryMeta(category).label],
        ["Город", city],
        ["Продавец", "Частное лицо"]
      ],
      views: 0
    };

    addedListings.unshift(newListing);
    persistAddedListings();

    state.query = "";
    state.category = "all";
    state.city = "all";
    state.onlyFavorites = false;
    state.sort = "newest";
    elements.searchInput.value = "";
    elements.sortSelect.value = "newest";
    justAddedId = newListing.id;
    render();

    elements.createForm.reset();
    updateDescriptionCounter();
    closeModal(elements.createModal);
    showToast("Объявление опубликовано и добавлено в ленту");

    window.setTimeout(() => {
      elements.feed.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 280);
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

    elements.emptyReset.addEventListener("click", resetFilters);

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
      button.addEventListener("click", () => {
        if (state.city !== "all") elements.adCity.value = state.city;
        openModal(elements.createModal, "#adTitle");
      });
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
    elements.createForm.addEventListener("submit", createListing);

    document.addEventListener("click", (event) => {
      if (!elements.cityPicker.contains(event.target)) setCityMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      const activeModal = getOpenModal();

      if (event.key === "Escape") {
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
    const existingIds = new Set(getAllListings().map((listing) => listing.id));
    let favoritesChanged = false;
    favoriteIds.forEach((id) => {
      if (!existingIds.has(id)) {
        favoriteIds.delete(id);
        favoritesChanged = true;
      }
    });
    if (favoritesChanged) persistFavorites();

    bindEvents();
    render();
  }

  init();
})();

