(() => {
  "use strict";

  const STORAGE_KEY = "refurbished_chair_expenses_v1";
  const OWNER_NAME_STORAGE_KEY = "refurbished_chair_owner_name_v1";
  const CATEGORIES_STORAGE_KEY = "refurbished_chair_categories_v2";
  const LEGACY_CUSTOM_CATEGORIES_KEY = "refurbished_chair_custom_categories_v1";

  const DEFAULT_CATEGORIES = [
    "餐飲",
    "交通",
    "娛樂",
    "日用品",
    "醫療",
    "宿舍",
    "其他",
    "學業",
  ];

  const CATEGORY_COLORS = {
    餐飲: "#C95A3F",
    交通: "#5D736B",
    娛樂: "#B87A68",
    日用品: "#C79B59",
    醫療: "#6B7C8C",
    宿舍: "#7A6356",
    其他: "#9A9188",
    學業: "#857384",
  };

  const EXTRA_CATEGORY_COLORS = [
    "#B86B4B",
    "#697D75",
    "#A67478",
    "#B3925B",
    "#757A8C",
    "#96745F",
    "#7D8772",
    "#A87B6C",
  ];

  // DOM 元素
  const siteTitleText = document.getElementById("site-title-text");
  const siteFooterText = document.getElementById("site-footer-text");
  const backHomeLink = document.getElementById("back-home-link");
  const viewMonthBtn = document.getElementById("view-month-btn");
  const viewWeekBtn = document.getElementById("view-week-btn");
  const categoryFilter = document.getElementById("cal-category-filter");
  const monthPicker = document.getElementById("cal-month-picker");
  const weekPickerWrap = document.getElementById("cal-week-picker-wrap");
  const weekRangeBtn = document.getElementById("cal-week-range-btn");
  const weekRangeText = document.getElementById("cal-week-range-text");
  const datePicker = document.getElementById("cal-date-picker");
  const prevBtn = document.getElementById("cal-prev-btn");
  const nextBtn = document.getElementById("cal-next-btn");
  const monthLabelEl = document.getElementById("cal-month-label");
  const monthStatsEl = document.getElementById("cal-month-stats");
  const calendarGrid = document.getElementById("calendar-grid");

  const dayListModal = document.getElementById("day-list-modal");
  const dayListTitle = document.getElementById("day-list-title");
  const dayListSubtitle = document.getElementById("day-list-subtitle");
  const dayListCloseBtn = document.getElementById("day-list-close-btn");
  const dayListEmpty = document.getElementById("day-list-empty");
  const dayListTableWrapper = document.getElementById("day-list-table-wrapper");
  const dayListTbody = document.getElementById("day-list-tbody");
  const dayListTotalLabel = document.getElementById("day-list-total-label");
  const dayListTotalAmount = document.getElementById("day-list-total-amount");

  const detailModal = document.getElementById("expense-detail-modal");
  const detailCategoryDot = document.getElementById("detail-category-dot");
  const detailTitle = document.getElementById("detail-title");
  const detailDate = document.getElementById("detail-date");
  const detailCloseBtn = document.getElementById("detail-close-btn");
  const detailItemTitle = document.getElementById("detail-item-title");
  const detailAmount = document.getElementById("detail-amount");
  const detailDateValue = document.getElementById("detail-date-value");
  const detailCategory = document.getElementById("detail-category");
  const detailPayment = document.getElementById("detail-payment");
  const detailNote = document.getElementById("detail-note");
  const detailPhotoRow = document.getElementById("detail-photo-row");
  const detailPhotoImg = document.getElementById("detail-photo-img");

  // 狀態
  let categories = loadCategories();
  let expenses = loadExpenses();
  let viewMode = "month"; // "month" | "week"
  let selectedCategory = ""; // "" 表示所有類別
  let selectedMonth = getInitialYearMonth();
  let selectedDate = getAnchorDateForMonth(selectedMonth);

  init();

  function init() {
    applySiteBranding();
    populateCategoryFilter();
    syncControls();

    viewMonthBtn.addEventListener("click", () => setViewMode("month"));
    viewWeekBtn.addEventListener("click", () => setViewMode("week"));
    categoryFilter.addEventListener("change", () => {
      selectedCategory = categoryFilter.value;
      renderCalendar();
    });

    monthPicker.addEventListener("change", () => {
      if (monthPicker.value) {
        selectedMonth = monthPicker.value;
        selectedDate = getAnchorDateForMonth(selectedMonth);
        renderCalendar();
      }
    });

    weekRangeBtn.addEventListener("click", () => {
      if (typeof datePicker.showPicker === "function") {
        datePicker.showPicker();
      } else {
        datePicker.focus();
        datePicker.click();
      }
    });

    datePicker.addEventListener("change", () => {
      if (datePicker.value && /^\d{4}-\d{2}-\d{2}$/.test(datePicker.value)) {
        selectedDate = datePicker.value;
        selectedMonth = selectedDate.slice(0, 7);
        syncControls();
        renderCalendar();
      }
    });

    prevBtn.addEventListener("click", () => {
      if (viewMode === "month") {
        shiftMonth(-1);
      } else {
        shiftWeek(-1);
      }
    });

    nextBtn.addEventListener("click", () => {
      if (viewMode === "month") {
        shiftMonth(1);
      } else {
        shiftWeek(1);
      }
    });

    calendarGrid.addEventListener("click", (event) => {
      const dayNumBtn = event.target.closest(".calendar-day-num");
      if (dayNumBtn && dayNumBtn.dataset.date) {
        openDayListModal(dayNumBtn.dataset.date);
        return;
      }

      const btn = event.target.closest(".calendar-item-btn");
      if (!btn) return;
      const item = expenses.find((entry) => entry.id === btn.dataset.id);
      if (item) {
        openDetailModal(item);
      }
    });

    dayListTbody.addEventListener("click", (event) => {
      const photoBtn = event.target.closest(".record-photo-btn");
      if (!photoBtn) return;
      const item = expenses.find((entry) => entry.id === photoBtn.dataset.id);
      if (item) {
        openDetailModal(item);
      }
    });

    dayListCloseBtn.addEventListener("click", closeDayListModal);
    dayListModal.addEventListener("click", (event) => {
      if (event.target === dayListModal) {
        closeDayListModal();
      }
    });

    detailCloseBtn.addEventListener("click", closeDetailModal);
    detailModal.addEventListener("click", (event) => {
      if (event.target === detailModal) {
        closeDetailModal();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (!detailModal.classList.contains("hidden")) {
          closeDetailModal();
        } else if (!dayListModal.classList.contains("hidden")) {
          closeDayListModal();
        }
      }
    });

    renderCalendar();

    if (window.ExpenseSync && window.ExpenseSync.isConfigured()) {
      window.ExpenseSync.syncNow()
        .then((res) => {
          if (res && res.changedLocal) {
            categories = loadCategories();
            expenses = loadExpenses();
            applySiteBranding();
            populateCategoryFilter();
            categoryFilter.value = selectedCategory;
            renderCalendar();
          }
        })
        .catch(() => {});
    }
  }

  function setViewMode(mode) {
    if (viewMode === mode) return;
    viewMode = mode;

    if (viewMode === "week") {
      // 若目前檢視月份與原本 selectedDate 不同，更新至該月份基準日
      if (!selectedDate.startsWith(selectedMonth)) {
        selectedDate = getAnchorDateForMonth(selectedMonth);
      }
    } else {
      selectedMonth = selectedDate.slice(0, 7);
    }

    syncControls();
    renderCalendar();
  }

  function syncControls() {
    const isMonth = viewMode === "month";

    viewMonthBtn.classList.toggle("is-active", isMonth);
    viewMonthBtn.setAttribute("aria-pressed", String(isMonth));
    viewWeekBtn.classList.toggle("is-active", !isMonth);
    viewWeekBtn.setAttribute("aria-pressed", String(!isMonth));

    monthPicker.classList.toggle("hidden", !isMonth);
    weekPickerWrap.classList.toggle("hidden", isMonth);

    monthPicker.value = selectedMonth;
    datePicker.value = selectedDate;
    weekRangeText.textContent = formatWeekRangeShort(selectedDate);

    prevBtn.title = isMonth ? "上個月" : "上一週";
    prevBtn.setAttribute("aria-label", prevBtn.title);
    nextBtn.title = isMonth ? "下個月" : "下一週";
    nextBtn.setAttribute("aria-label", nextBtn.title);
  }

  // ===== 資料讀取 =====

  function applySiteBranding() {
    let ownerName = "";
    try {
      const saved = localStorage.getItem(OWNER_NAME_STORAGE_KEY);
      if (typeof saved === "string") {
        ownerName = saved.trim();
      }
    } catch {
      // 忽略錯誤
    }
    const siteName = ownerName ? `${ownerName}的記帳網站` : "我的記帳網站";
    document.title = `支出日曆 — ${siteName}`;
    if (siteTitleText) {
      siteTitleText.textContent = siteName;
    }
    if (siteFooterText) {
      siteFooterText.textContent = `🐾 ${siteName} ・ 小貓陪你安心管荷包 🐾`;
    }
  }

  function loadCategories() {
    try {
      const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const cleaned = parsed
            .map((opt) => (typeof opt === "string" ? opt.trim() : ""))
            .filter(Boolean);
          if (cleaned.length > 0) {
            return [...new Set(cleaned)];
          }
        }
      }
    } catch {
      // 忽略錯誤
    }

    const merged = [...DEFAULT_CATEGORIES];
    try {
      const legacyRaw = localStorage.getItem(LEGACY_CUSTOM_CATEGORIES_KEY);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw);
        if (Array.isArray(parsed)) {
          parsed.forEach((opt) => {
            if (typeof opt === "string" && opt.trim() && !merged.includes(opt.trim())) {
              merged.push(opt.trim());
            }
          });
        }
      }
    } catch {
      // 忽略錯誤
    }
    return merged;
  }

  function populateCategoryFilter() {
    categoryFilter.innerHTML = "";
    const allOpt = document.createElement("option");
    allOpt.value = "";
    allOpt.textContent = "所有類別";
    categoryFilter.appendChild(allOpt);

    categories.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      categoryFilter.appendChild(opt);
    });
  }

  function getCategoryColor(category) {
    if (CATEGORY_COLORS[category]) {
      return CATEGORY_COLORS[category];
    }
    const idx = categories.indexOf(category);
    const colorIdx = idx >= 0 ? idx % EXTRA_CATEGORY_COLORS.length : 0;
    return EXTRA_CATEGORY_COLORS[colorIdx];
  }

  function loadExpenses() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  // ===== 日期與格式化工具 =====

  function formatDateObj(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseDateString(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function getTodayDateString() {
    return formatDateObj(new Date());
  }

  function getCurrentYearMonth() {
    return getTodayDateString().slice(0, 7);
  }

  function getInitialYearMonth() {
    const params = new URLSearchParams(window.location.search);
    const monthParam = params.get("month");
    if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      return monthParam;
    }
    return getCurrentYearMonth();
  }

  function getAnchorDateForMonth(ym) {
    const today = getTodayDateString();
    if (today.startsWith(ym)) {
      return today;
    }
    return `${ym}-01`;
  }

  function shiftMonth(delta) {
    const [yearStr, monthStr] = selectedMonth.split("-");
    const date = new Date(Number(yearStr), Number(monthStr) - 1 + delta, 1);
    selectedMonth = formatDateObj(date).slice(0, 7);
    selectedDate = getAnchorDateForMonth(selectedMonth);
    syncControls();
    renderCalendar();
  }

  function shiftWeek(delta) {
    const date = parseDateString(selectedDate);
    date.setDate(date.getDate() + delta * 7);
    selectedDate = formatDateObj(date);
    selectedMonth = selectedDate.slice(0, 7);
    syncControls();
    renderCalendar();
  }

  function formatCurrency(value) {
    const isInteger = Number.isInteger(value);
    const formatted = value.toLocaleString("zh-TW", {
      minimumFractionDigits: isInteger ? 0 : 1,
      maximumFractionDigits: 2,
    });
    return `NT$ ${formatted}`;
  }

  function getWeekBounds(dateStr) {
    const anchor = parseDateString(dateStr);
    const sunday = new Date(anchor);
    sunday.setDate(anchor.getDate() - anchor.getDay());
    const saturday = new Date(sunday);
    saturday.setDate(sunday.getDate() + 6);
    return { sunday, saturday };
  }

  function formatWeekRangeShort(dateStr) {
    const { sunday, saturday } = getWeekBounds(dateStr);
    const sy = sunday.getFullYear();
    const sm = sunday.getMonth() + 1;
    const sd = sunday.getDate();
    const ey = saturday.getFullYear();
    const em = saturday.getMonth() + 1;
    const ed = saturday.getDate();

    if (sy !== ey) {
      return `${sy}/${sm}/${sd} ～ ${ey}/${em}/${ed}`;
    }
    return `${sy}/${sm}/${sd} ～ ${em}/${ed}`;
  }

  // ===== 渲染日曆 =====

  function renderCalendar() {
    if (backHomeLink) {
      backHomeLink.href = `index.html?month=${encodeURIComponent(selectedMonth)}`;
    }

    calendarGrid.classList.toggle("is-week-view", viewMode === "week");

    if (viewMode === "week") {
      renderWeekView();
    } else {
      renderMonthView();
    }
  }

  function renderMonthView() {
    const [yearStr, monthStr] = selectedMonth.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);

    monthLabelEl.textContent = `${year} 年 ${month} 月`;

    const monthlyExpenses = expenses
      .filter(
        (item) =>
          item.date.startsWith(selectedMonth) &&
          (!selectedCategory || item.category === selectedCategory)
      )
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

    const total = monthlyExpenses.reduce((sum, item) => sum + item.amount, 0);
    const catPrefix = selectedCategory ? `${selectedCategory} ・ ` : "";
    monthStatsEl.textContent = `${catPrefix}共 ${monthlyExpenses.length} 筆 ・ 總計 ${formatCurrency(total)}`;

    const byDate = groupByDate(monthlyExpenses);

    const firstDayOfWeek = new Date(year, month - 1, 1).getDay(); // 0 = 週日
    const daysInMonth = new Date(year, month, 0).getDate();
    const totalCells = Math.ceil((firstDayOfWeek + daysInMonth) / 7) * 7;
    const todayStr = getTodayDateString();

    calendarGrid.innerHTML = "";
    const fragment = document.createDocumentFragment();

    for (let cellIdx = 0; cellIdx < totalCells; cellIdx++) {
      const dayNumber = cellIdx - firstDayOfWeek + 1;

      if (dayNumber < 1 || dayNumber > daysInMonth) {
        const emptyCell = document.createElement("div");
        emptyCell.className = "calendar-day is-outside";
        emptyCell.setAttribute("aria-hidden", "true");
        fragment.appendChild(emptyCell);
        continue;
      }

      const dateStr = `${yearStr}-${monthStr}-${String(dayNumber).padStart(2, "0")}`;
      const dayItems = byDate.get(dateStr) || [];
      fragment.appendChild(createDayCell(dateStr, String(dayNumber), dayItems, todayStr));
    }

    calendarGrid.appendChild(fragment);
  }

  function renderWeekView() {
    const anchor = parseDateString(selectedDate);
    const sunday = new Date(anchor);
    sunday.setDate(anchor.getDate() - anchor.getDay());

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      weekDates.push(d);
    }

    const startDate = weekDates[0];
    const endDate = weekDates[6];
    const startStr = formatDateObj(startDate);
    const endStr = formatDateObj(endDate);

    monthLabelEl.textContent = `${startDate.getFullYear()}/${startDate.getMonth() + 1}/${startDate.getDate()}（日）～ ${endDate.getFullYear()}/${endDate.getMonth() + 1}/${endDate.getDate()}（六）`;

    const weekDateSet = new Set(weekDates.map(formatDateObj));
    const weekExpenses = expenses
      .filter(
        (item) =>
          weekDateSet.has(item.date) &&
          (!selectedCategory || item.category === selectedCategory)
      )
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

    const total = weekExpenses.reduce((sum, item) => sum + item.amount, 0);
    const catPrefix = selectedCategory ? `${selectedCategory} ・ ` : "";
    monthStatsEl.textContent = `${catPrefix}共 ${weekExpenses.length} 筆 ・ 總計 ${formatCurrency(total)}`;

    const byDate = groupByDate(weekExpenses);
    const todayStr = getTodayDateString();
    const crossesMonth = startStr.slice(0, 7) !== endStr.slice(0, 7);

    calendarGrid.innerHTML = "";
    const fragment = document.createDocumentFragment();

    weekDates.forEach((d) => {
      const dateStr = formatDateObj(d);
      const label = crossesMonth || d.getDate() === 1
        ? `${d.getMonth() + 1}/${d.getDate()}`
        : String(d.getDate());
      const dayItems = byDate.get(dateStr) || [];
      fragment.appendChild(createDayCell(dateStr, label, dayItems, todayStr));
    });

    calendarGrid.appendChild(fragment);
  }

  function groupByDate(items) {
    const map = new Map();
    for (const item of items) {
      if (!map.has(item.date)) {
        map.set(item.date, []);
      }
      map.get(item.date).push(item);
    }
    return map;
  }

  function createDayCell(dateStr, dayLabel, dayItems, todayStr) {
    const cell = document.createElement("div");
    cell.className = "calendar-day";
    if (dateStr === todayStr) {
      cell.classList.add("is-today");
    }

    const dayHeader = document.createElement("div");
    dayHeader.className = "calendar-day-header";

    const dayNumBtn = document.createElement("button");
    dayNumBtn.type = "button";
    dayNumBtn.className = "calendar-day-num";
    dayNumBtn.dataset.date = dateStr;
    dayNumBtn.textContent = dayLabel;
    dayNumBtn.title = `查看 ${dateStr} 支出紀錄列表`;
    dayNumBtn.setAttribute("aria-label", `查看 ${dateStr} 支出紀錄列表`);
    dayHeader.appendChild(dayNumBtn);

    cell.appendChild(dayHeader);

    if (dayItems.length > 0) {
      const itemsList = document.createElement("div");
      itemsList.className = "calendar-day-items";

      dayItems.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "calendar-item-btn";
        btn.dataset.id = item.id;
        btn.title = `${item.title}（點擊查看詳細內容）`;

        const dot = document.createElement("span");
        dot.className = "calendar-item-dot";
        dot.style.backgroundColor = getCategoryColor(item.category);

        const text = document.createElement("span");
        text.className = "calendar-item-text";
        text.textContent = item.title;

        btn.append(dot, text);
        itemsList.appendChild(btn);
      });

      cell.appendChild(itemsList);
    }

    return cell;
  }

  // ===== 單日支出紀錄列表彈出視窗 =====

  function formatDateHeading(dateStr) {
    const d = parseDateString(dateStr);
    const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
    return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日（${weekdays[d.getDay()]}）`;
  }

  function openDayListModal(dateStr) {
    const dayItems = expenses
      .filter(
        (item) =>
          item.date === dateStr &&
          (!selectedCategory || item.category === selectedCategory)
      )
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

    const dayTotal = dayItems.reduce((sum, item) => sum + item.amount, 0);
    const catPrefix = selectedCategory ? `${selectedCategory} ・ ` : "";

    dayListTitle.textContent = `${formatDateHeading(dateStr)} 支出紀錄`;
    dayListSubtitle.textContent = `${catPrefix}共 ${dayItems.length} 筆`;

    dayListTbody.innerHTML = "";

    if (dayItems.length === 0) {
      dayListEmpty.classList.remove("hidden");
      dayListTableWrapper.classList.add("hidden");
    } else {
      dayListEmpty.classList.add("hidden");
      dayListTableWrapper.classList.remove("hidden");

      const fragment = document.createDocumentFragment();
      dayItems.forEach((item) => {
        const tr = document.createElement("tr");

        const tdCategory = document.createElement("td");
        const catTag = document.createElement("span");
        catTag.className = "category-tag";
        const catDot = document.createElement("span");
        catDot.className = "category-dot";
        catDot.style.backgroundColor = getCategoryColor(item.category);
        catTag.append(catDot, document.createTextNode(item.category));
        tdCategory.appendChild(catTag);

        const tdTitle = document.createElement("td");
        tdTitle.className = "cell-title";
        tdTitle.textContent = item.title;

        const tdPayment = document.createElement("td");
        const payBadge = document.createElement("span");
        payBadge.className = "payment-badge";
        payBadge.textContent = item.payment;
        tdPayment.appendChild(payBadge);

        const tdAmount = document.createElement("td");
        tdAmount.className = "cell-amount";
        tdAmount.textContent = formatCurrency(item.amount);

        const tdNote = document.createElement("td");
        tdNote.className = "cell-note";
        tdNote.textContent = item.note || "—";

        const tdPhoto = document.createElement("td");
        tdPhoto.className = "cell-photo";
        if (item.photo) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "record-photo-btn";
          btn.dataset.id = item.id;
          btn.title = `查看「${item.title}」詳細內容與照片`;
          btn.setAttribute("aria-label", `查看 ${item.title} 詳細內容與照片`);

          const img = document.createElement("img");
          img.src = item.photo;
          img.alt = `${item.title} 照片`;
          img.className = "record-photo-thumb";
          btn.appendChild(img);
          tdPhoto.appendChild(btn);
        } else {
          tdPhoto.textContent = "—";
        }

        tr.append(tdCategory, tdTitle, tdPayment, tdAmount, tdNote, tdPhoto);
        fragment.appendChild(tr);
      });

      dayListTbody.appendChild(fragment);
      dayListTotalLabel.textContent = selectedCategory ? `${selectedCategory} 當日總支出` : "當日總支出";
      dayListTotalAmount.textContent = formatCurrency(dayTotal);
    }

    dayListModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    dayListCloseBtn.focus();
  }

  function closeDayListModal() {
    dayListModal.classList.add("hidden");
    if (detailModal.classList.contains("hidden")) {
      document.body.classList.remove("modal-open");
    }
  }

  // ===== 單筆詳細內容彈出視窗 =====

  function openDetailModal(item) {
    const color = getCategoryColor(item.category);
    detailCategoryDot.style.backgroundColor = color;
    detailTitle.textContent = "支出詳細內容";
    detailDate.textContent = item.date;

    detailItemTitle.textContent = item.title;
    detailAmount.textContent = formatCurrency(item.amount);
    detailDateValue.textContent = item.date;

    detailCategory.innerHTML = "";
    const catTag = document.createElement("span");
    catTag.className = "category-tag";
    const catDot = document.createElement("span");
    catDot.className = "category-dot";
    catDot.style.backgroundColor = color;
    catTag.append(catDot, document.createTextNode(item.category));
    detailCategory.appendChild(catTag);

    detailPayment.innerHTML = "";
    const payBadge = document.createElement("span");
    payBadge.className = "payment-badge";
    payBadge.textContent = item.payment;
    detailPayment.appendChild(payBadge);

    detailNote.textContent = item.note || "—";

    if (item.photo) {
      detailPhotoImg.src = item.photo;
      detailPhotoRow.classList.remove("hidden");
    } else {
      detailPhotoImg.removeAttribute("src");
      detailPhotoRow.classList.add("hidden");
    }

    detailModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    detailCloseBtn.focus();
  }

  function closeDetailModal() {
    detailModal.classList.add("hidden");
    if (dayListModal.classList.contains("hidden")) {
      document.body.classList.remove("modal-open");
    }
  }
})();
