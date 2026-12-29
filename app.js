(() => {
  "use strict";

  const STORAGE_KEY = "refurbished_chair_expenses_v1";
  const OWNER_NAME_STORAGE_KEY = "refurbished_chair_owner_name_v1";
  const MONTHLY_BUDGETS_STORAGE_KEY = "refurbished_chair_monthly_budgets_v1";
  const BUDGET_MODE_STORAGE_KEY = "refurbished_chair_budget_mode_v1";
  const CATEGORIES_STORAGE_KEY = "refurbished_chair_categories_v2";
  const PAYMENTS_STORAGE_KEY = "refurbished_chair_payments_v2";
  const LEGACY_CUSTOM_CATEGORIES_KEY = "refurbished_chair_custom_categories_v1";
  const LEGACY_CUSTOM_PAYMENTS_KEY = "refurbished_chair_custom_payments_v1";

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

  const DEFAULT_PAYMENT_METHODS = ["現金", "一卡通/悠遊卡"];

  // Coral 棉紙文具 × 暖珊瑚色系配色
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
  const editOwnerBtn = document.getElementById("edit-owner-btn");
  const ownerModal = document.getElementById("owner-modal");
  const ownerModalTitle = document.getElementById("owner-modal-title");
  const ownerModalSubtitle = document.getElementById("owner-modal-subtitle");
  const ownerModalCloseBtn = document.getElementById("owner-modal-close-btn");
  const ownerNameForm = document.getElementById("owner-name-form");
  const ownerNameInput = document.getElementById("owner-name-input");
  const ownerModalCancelBtn = document.getElementById("owner-modal-cancel-btn");
  const ownerModalSubmitBtn = document.getElementById("owner-modal-submit-btn");

  const exportBackupBtn = document.getElementById("export-backup-btn");
  const importBackupInput = document.getElementById("import-backup-input");
  const form = document.getElementById("expense-form");
  const titleInput = document.getElementById("expense-title");
  const amountInput = document.getElementById("expense-amount");
  const dateInput = document.getElementById("expense-date");
  const categorySelect = document.getElementById("expense-category");
  const paymentSelect = document.getElementById("expense-payment");
  const editCategoryBtn = document.getElementById("edit-category-btn");
  const editPaymentBtn = document.getElementById("edit-payment-btn");
  const noteInput = document.getElementById("expense-note");
  const photoFileInput = document.getElementById("expense-photo-file");
  const photoCameraInput = document.getElementById("expense-photo-camera");
  const photoPreviewBox = document.getElementById("photo-preview-box");
  const photoPreviewImg = document.getElementById("photo-preview-img");
  const photoRemoveBtn = document.getElementById("photo-remove-btn");
  const formError = document.getElementById("form-error");

  const monthPicker = document.getElementById("month-picker");
  const prevMonthBtn = document.getElementById("prev-month-btn");
  const nextMonthBtn = document.getElementById("next-month-btn");
  const totalBanner = document.getElementById("total-banner");
  const selectedMonthLabel = document.getElementById("selected-month-label");
  const monthlyTotalEl = document.getElementById("monthly-total");
  const budgetModeBudgetBtn = document.getElementById("budget-mode-budget-btn");
  const budgetModeIncomeBtn = document.getElementById("budget-mode-income-btn");
  const monthlyBudgetInput = document.getElementById("monthly-budget-input");
  const budgetClearBtn = document.getElementById("budget-clear-btn");
  const budgetStatusEl = document.getElementById("budget-status");

  const statsEmpty = document.getElementById("stats-empty");
  const statsContent = document.getElementById("stats-content");
  const pieChartSvg = document.getElementById("pie-chart");
  const pieTooltip = document.getElementById("pie-tooltip");
  const categoryList = document.getElementById("category-list");

  const recordsCount = document.getElementById("records-count");
  const calendarLink = document.getElementById("calendar-link");
  const recordsEmpty = document.getElementById("records-empty");
  const recordsTableWrapper = document.getElementById("records-table-wrapper");
  const recordsTbody = document.getElementById("records-tbody");

  const categoryModal = document.getElementById("category-modal");
  const modalCategoryDot = document.getElementById("modal-category-dot");
  const modalTitle = document.getElementById("modal-title");
  const modalSubtitle = document.getElementById("modal-subtitle");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalTbody = document.getElementById("modal-tbody");
  const modalTotalLabel = document.getElementById("modal-total-label");
  const modalTotalAmount = document.getElementById("modal-total-amount");

  const photoLightboxModal = document.getElementById("photo-lightbox-modal");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxSubtitle = document.getElementById("lightbox-subtitle");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCloseBtn = document.getElementById("lightbox-close-btn");

  const optionsModal = document.getElementById("options-modal");
  const optionsModalTitle = document.getElementById("options-modal-title");
  const optionsModalCloseBtn = document.getElementById("options-modal-close-btn");
  const optionsNewInput = document.getElementById("options-new-input");
  const optionsAddBtn = document.getElementById("options-add-btn");
  const optionsModalError = document.getElementById("options-modal-error");
  const optionsManageList = document.getElementById("options-manage-list");

  const deleteConfirmModal = document.getElementById("delete-confirm-modal");
  const deleteModalCloseBtn = document.getElementById("delete-modal-close-btn");
  const deleteTargetTitle = document.getElementById("delete-target-title");
  const deleteTargetMeta = document.getElementById("delete-target-meta");
  const deleteModalBackBtn = document.getElementById("delete-modal-back-btn");
  const deleteModalConfirmBtn = document.getElementById("delete-modal-confirm-btn");

  const syncOpenBtn = document.getElementById("sync-open-btn");
  const syncStatusDot = document.getElementById("sync-status-dot");
  const syncBtnLabel = document.getElementById("sync-btn-label");
  const syncModal = document.getElementById("sync-modal");
  const syncModalCloseBtn = document.getElementById("sync-modal-close-btn");
  const syncStateText = document.getElementById("sync-state-text");
  const syncLastTime = document.getElementById("sync-last-time");
  const syncTokenForm = document.getElementById("sync-token-form");
  const syncTokenInput = document.getElementById("sync-token-input");
  const syncToggleVisBtn = document.getElementById("sync-toggle-vis-btn");
  const syncModalError = document.getElementById("sync-modal-error");
  const syncModalSuccess = document.getElementById("sync-modal-success");
  const syncConnectBtn = document.getElementById("sync-connect-btn");
  const syncNowBtn = document.getElementById("sync-now-btn");
  const syncDisconnectBtn = document.getElementById("sync-disconnect-btn");

  // 狀態
  let ownerName = loadOwnerName();
  let monthlyBudgets = loadMonthlyBudgets();
  let budgetMode = loadBudgetMode(); // "budget" | "income"
  let categories = loadOptionList(CATEGORIES_STORAGE_KEY, LEGACY_CUSTOM_CATEGORIES_KEY, DEFAULT_CATEGORIES);
  let paymentMethods = loadOptionList(PAYMENTS_STORAGE_KEY, LEGACY_CUSTOM_PAYMENTS_KEY, DEFAULT_PAYMENT_METHODS);
  let expenses = loadExpenses();
  let selectedMonth = getInitialYearMonth();
  let editingId = null;
  let pendingPhotoDataUrl = "";
  let editingPhotoDataUrl = "";
  let activeOptionType = null; // "category" | "payment" | null
  let renamingOptionIndex = -1;
  let pendingDeleteId = null;

  // 初始化
  init();

  function init() {
    applySiteBranding();
    dateInput.value = getTodayDateString();
    monthPicker.value = selectedMonth;
    renderSelectOptions(categorySelect, categories);
    renderSelectOptions(paymentSelect, paymentMethods);

    editOwnerBtn.addEventListener("click", () => openOwnerModal(false));
    ownerModalCloseBtn.addEventListener("click", closeOwnerModal);
    ownerModalCancelBtn.addEventListener("click", closeOwnerModal);
    ownerModal.addEventListener("click", (event) => {
      if (event.target === ownerModal) {
        closeOwnerModal();
      }
    });
    ownerNameForm.addEventListener("submit", handleSaveOwnerName);

    form.addEventListener("submit", handleAddExpense);
    exportBackupBtn.addEventListener("click", handleExportBackup);
    importBackupInput.addEventListener("change", handleImportBackup);
    editCategoryBtn.addEventListener("click", () => openOptionsModal("category"));
    editPaymentBtn.addEventListener("click", () => openOptionsModal("payment"));
    optionsModalCloseBtn.addEventListener("click", closeOptionsModal);
    optionsModal.addEventListener("click", (event) => {
      if (event.target === optionsModal) {
        closeOptionsModal();
      }
    });
    optionsAddBtn.addEventListener("click", handleAddOptionInModal);
    optionsNewInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        handleAddOptionInModal();
      }
    });
    optionsManageList.addEventListener("click", handleOptionsListClick);
    optionsManageList.addEventListener("keydown", handleOptionsListKeydown);
    photoFileInput.addEventListener("change", handleFormPhotoSelect);
    photoCameraInput.addEventListener("change", handleFormPhotoSelect);
    photoRemoveBtn.addEventListener("click", clearFormPhoto);
    monthPicker.addEventListener("change", handleMonthChange);
    prevMonthBtn.addEventListener("click", () => shiftMonth(-1));
    nextMonthBtn.addEventListener("click", () => shiftMonth(1));
    budgetModeBudgetBtn.addEventListener("click", () => setBudgetMode("budget"));
    budgetModeIncomeBtn.addEventListener("click", () => setBudgetMode("income"));
    monthlyBudgetInput.addEventListener("input", handleBudgetInput);
    budgetClearBtn.addEventListener("click", handleClearBudget);
    recordsTbody.addEventListener("click", handleTableClick);
    recordsTbody.addEventListener("change", handleTableChange);
    recordsTbody.addEventListener("keydown", handleTableKeydown);
    modalTbody.addEventListener("click", handleModalPhotoClick);
    modalCloseBtn.addEventListener("click", closeCategoryModal);
    categoryModal.addEventListener("click", (event) => {
      if (event.target === categoryModal) {
        closeCategoryModal();
      }
    });
    lightboxCloseBtn.addEventListener("click", closePhotoLightbox);
    photoLightboxModal.addEventListener("click", (event) => {
      if (event.target === photoLightboxModal) {
        closePhotoLightbox();
      }
    });
    deleteModalCloseBtn.addEventListener("click", closeDeleteConfirmModal);
    deleteModalBackBtn.addEventListener("click", closeDeleteConfirmModal);
    deleteModalConfirmBtn.addEventListener("click", confirmDeleteExpense);
    deleteConfirmModal.addEventListener("click", (event) => {
      if (event.target === deleteConfirmModal) {
        closeDeleteConfirmModal();
      }
    });
    if (syncOpenBtn) {
      syncOpenBtn.addEventListener("click", openSyncModal);
    }
    if (syncModalCloseBtn) {
      syncModalCloseBtn.addEventListener("click", closeSyncModal);
    }
    if (syncModal) {
      syncModal.addEventListener("click", (event) => {
        if (event.target === syncModal) {
          closeSyncModal();
        }
      });
    }
    if (syncTokenForm) {
      syncTokenForm.addEventListener("submit", handleSyncConnect);
    }
    if (syncToggleVisBtn) {
      syncToggleVisBtn.addEventListener("click", handleToggleTokenVisibility);
    }
    if (syncNowBtn) {
      syncNowBtn.addEventListener("click", handleManualSyncNow);
    }
    if (syncDisconnectBtn) {
      syncDisconnectBtn.addEventListener("click", handleSyncDisconnect);
    }
    if (window.ExpenseSync) {
      window.ExpenseSync.onStatusChange(handleSyncStatusEvent);
    }
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (!photoLightboxModal.classList.contains("hidden")) {
          closePhotoLightbox();
        } else if (!deleteConfirmModal.classList.contains("hidden")) {
          closeDeleteConfirmModal();
        } else if (syncModal && !syncModal.classList.contains("hidden")) {
          closeSyncModal();
        } else if (!ownerModal.classList.contains("hidden")) {
          closeOwnerModal();
        } else if (!optionsModal.classList.contains("hidden")) {
          closeOptionsModal();
        } else if (!categoryModal.classList.contains("hidden")) {
          closeCategoryModal();
        }
      }
    });

    render();
    refreshSyncUI();

    if (window.ExpenseSync && window.ExpenseSync.isConfigured()) {
      window.ExpenseSync.syncNow().catch(() => {});
    }

    if (!hasSavedOwnerName()) {
      openOwnerModal(true);
    }
  }

  // ===== GitHub 雲端同步互動 =====

  function reloadAllFromStorage() {
    ownerName = loadOwnerName();
    monthlyBudgets = loadMonthlyBudgets();
    budgetMode = loadBudgetMode();
    categories = loadOptionList(CATEGORIES_STORAGE_KEY, LEGACY_CUSTOM_CATEGORIES_KEY, DEFAULT_CATEGORIES);
    paymentMethods = loadOptionList(PAYMENTS_STORAGE_KEY, LEGACY_CUSTOM_PAYMENTS_KEY, DEFAULT_PAYMENT_METHODS);
    expenses = loadExpenses();

    applySiteBranding();
    renderSelectOptions(categorySelect, categories);
    renderSelectOptions(paymentSelect, paymentMethods);
    render();
  }

  function refreshSyncUI(overrideStatus, overrideMessage) {
    if (!window.ExpenseSync || !syncStatusDot || !syncBtnLabel) return;
    const config = window.ExpenseSync.loadConfig();
    const configured = Boolean(config.token);
    const status = overrideStatus || (configured ? "synced" : "disconnected");

    syncStatusDot.className = `sync-status-dot is-${status}`;
    if (status === "syncing") {
      syncBtnLabel.textContent = "同步中...";
    } else if (status === "error") {
      syncBtnLabel.textContent = "同步失敗";
    } else if (configured) {
      syncBtnLabel.textContent = "已同步";
    } else {
      syncBtnLabel.textContent = "雲端同步";
    }

    if (syncStateText) {
      if (status === "syncing") {
        syncStateText.textContent = overrideMessage || "同步中...";
      } else if (status === "error") {
        syncStateText.textContent = "同步失敗（請檢查 Token 或網路）";
      } else if (configured) {
        syncStateText.textContent = config.username
          ? `已連線（@${config.username}）`
          : "已連線至私人 Gist";
      } else {
        syncStateText.textContent = "尚未連線（僅存於本機）";
      }
    }

    if (syncLastTime) {
      syncLastTime.textContent = window.ExpenseSync.formatLastSynced(config.lastSyncedAt);
    }

    if (syncNowBtn) {
      syncNowBtn.classList.toggle("hidden", !configured);
      syncNowBtn.disabled = status === "syncing";
    }
    if (syncDisconnectBtn) {
      syncDisconnectBtn.classList.toggle("hidden", !configured);
      syncDisconnectBtn.disabled = status === "syncing";
    }
    if (syncConnectBtn) {
      syncConnectBtn.disabled = status === "syncing";
      syncConnectBtn.textContent = status === "syncing" ? "同步中..." : configured ? "更新並同步" : "儲存並同步";
    }
  }

  function handleSyncStatusEvent(event) {
    if (!event) return;
    if (event.status === "synced" && event.changedLocal) {
      reloadAllFromStorage();
    }
    refreshSyncUI(event.status, event.message);
    if (event.status === "error" && syncModalError && syncModal && !syncModal.classList.contains("hidden")) {
      syncModalError.textContent = event.message || "同步失敗，請稍後再試。";
      if (syncModalSuccess) syncModalSuccess.classList.add("hidden");
    }
  }

  function openSyncModal() {
    if (!syncModal || !window.ExpenseSync) return;
    const config = window.ExpenseSync.loadConfig();
    syncTokenInput.value = config.token || "";
    syncTokenInput.type = "password";
    syncToggleVisBtn.textContent = "顯示";
    syncModalError.textContent = "";
    syncModalSuccess.classList.add("hidden");
    refreshSyncUI();

    syncModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    syncTokenInput.focus();
  }

  function closeSyncModal() {
    if (!syncModal) return;
    syncModal.classList.add("hidden");
    if (
      categoryModal.classList.contains("hidden") &&
      optionsModal.classList.contains("hidden") &&
      ownerModal.classList.contains("hidden") &&
      deleteConfirmModal.classList.contains("hidden") &&
      photoLightboxModal.classList.contains("hidden")
    ) {
      document.body.classList.remove("modal-open");
    }
  }

  function handleToggleTokenVisibility() {
    const isPassword = syncTokenInput.type === "password";
    syncTokenInput.type = isPassword ? "text" : "password";
    syncToggleVisBtn.textContent = isPassword ? "隱藏" : "顯示";
  }

  async function handleSyncConnect(event) {
    event.preventDefault();
    if (!window.ExpenseSync) return;
    syncModalError.textContent = "";
    syncModalSuccess.classList.add("hidden");

    const token = syncTokenInput.value.trim();
    if (!token) {
      syncModalError.textContent = "請先貼上 GitHub Personal Access Token。";
      syncTokenInput.focus();
      return;
    }

    try {
      await window.ExpenseSync.connectWithToken(token);
      syncModalSuccess.textContent = "連線成功！已與你的 GitHub 私人 Gist 完成雙向同步。";
      syncModalSuccess.classList.remove("hidden");
    } catch (err) {
      syncModalError.textContent = err.message || "連線失敗，請檢查 Token 是否正確。";
    }
  }

  async function handleManualSyncNow() {
    if (!window.ExpenseSync) return;
    syncModalError.textContent = "";
    syncModalSuccess.classList.add("hidden");

    try {
      await window.ExpenseSync.syncNow({ forcePush: true });
      syncModalSuccess.textContent = "同步完成！本機與雲端已是最新狀態。";
      syncModalSuccess.classList.remove("hidden");
    } catch (err) {
      syncModalError.textContent = err.message || "同步失敗，請稍後再試。";
    }
  }

  function handleSyncDisconnect() {
    if (!window.ExpenseSync) return;
    window.ExpenseSync.disconnect();
    syncTokenInput.value = "";
    syncModalError.textContent = "";
    syncModalSuccess.textContent = "已中斷雲端同步並清除本機 Token（本機帳目仍完整保留）。";
    syncModalSuccess.classList.remove("hidden");
    refreshSyncUI("disconnected");
  }

  // ===== 自訂記帳本名稱 =====

  function hasSavedOwnerName() {
    try {
      return localStorage.getItem(OWNER_NAME_STORAGE_KEY) !== null;
    } catch {
      return true;
    }
  }

  function loadOwnerName() {
    try {
      const saved = localStorage.getItem(OWNER_NAME_STORAGE_KEY);
      return typeof saved === "string" ? saved.trim() : "";
    } catch {
      return "";
    }
  }

  function saveOwnerName(name) {
    ownerName = name.trim();
    try {
      localStorage.setItem(OWNER_NAME_STORAGE_KEY, ownerName);
    } catch {
      // 忽略本地儲存錯誤
    }
    if (window.ExpenseSync) {
      window.ExpenseSync.touchSetting("ownerName");
      window.ExpenseSync.scheduleSync();
    }
    applySiteBranding();
  }

  function getSiteDisplayName() {
    return ownerName ? `${ownerName}的記帳網站` : "我的記帳網站";
  }

  function applySiteBranding() {
    const siteName = getSiteDisplayName();
    document.title = siteName;
    if (siteTitleText) {
      siteTitleText.textContent = siteName;
    }
    if (siteFooterText) {
      siteFooterText.textContent = `🐾 ${siteName} ・ 小貓陪你安心管荷包 🐾`;
    }
  }

  function openOwnerModal(isFirstVisit) {
    ownerModalTitle.textContent = isFirstVisit ? "🐾 歡迎使用記帳網站！" : "✏️ 修改記帳本名稱";
    ownerModalSubtitle.textContent = isFirstVisit
      ? "請輸入你的名字或暱稱，打造專屬你的記帳網站"
      : "輸入新的名字或暱稱，立即更新網站標題";
    ownerModalCancelBtn.textContent = isFirstVisit ? "先略過" : "取消";
    ownerModalSubmitBtn.textContent = isFirstVisit ? "確定" : "儲存";
    ownerNameInput.value = ownerName;

    ownerModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    ownerNameInput.focus();
    ownerNameInput.select();
  }

  function closeOwnerModal() {
    if (!hasSavedOwnerName()) {
      saveOwnerName("");
    }
    ownerModal.classList.add("hidden");
    if (
      categoryModal.classList.contains("hidden") &&
      optionsModal.classList.contains("hidden") &&
      photoLightboxModal.classList.contains("hidden")
    ) {
      document.body.classList.remove("modal-open");
    }
  }

  function handleSaveOwnerName(event) {
    event.preventDefault();
    saveOwnerName(ownerNameInput.value);
    closeOwnerModal();
  }

  // ===== 自訂下拉選單選項（新增／重新命名／刪除） =====

  function loadOptionList(storageKey, legacyCustomKey, defaults) {
    try {
      const raw = localStorage.getItem(storageKey);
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

    const merged = [...defaults];
    try {
      const legacyRaw = localStorage.getItem(legacyCustomKey);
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

  function saveOptionList(storageKey, fullList) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(fullList));
    } catch {
      // 忽略本地儲存錯誤
    }
    if (window.ExpenseSync) {
      const field = storageKey === CATEGORIES_STORAGE_KEY ? "categories" : "paymentMethods";
      window.ExpenseSync.touchSetting(field);
      window.ExpenseSync.scheduleSync();
    }
  }

  function renderSelectOptions(selectEl, options, selectedValue) {
    const current = selectedValue !== undefined ? selectedValue : selectEl.value;
    selectEl.innerHTML = "";
    options.forEach((opt) => {
      const optionEl = document.createElement("option");
      optionEl.value = opt;
      optionEl.textContent = opt;
      if (opt === current) optionEl.selected = true;
      selectEl.appendChild(optionEl);
    });
  }

  function openOptionsModal(type) {
    activeOptionType = type;
    renamingOptionIndex = -1;
    optionsModalError.textContent = "";
    optionsNewInput.value = "";

    const isCategory = type === "category";
    optionsModalTitle.textContent = isCategory ? "編輯類別選項" : "編輯支付方式選項";
    optionsNewInput.placeholder = isCategory ? "輸入新類別名稱（例如：寵物）" : "輸入新支付方式（例如：信用卡、LINE Pay）";

    renderOptionsManageList();
    optionsModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    optionsNewInput.focus();
  }

  function closeOptionsModal() {
    optionsModal.classList.add("hidden");
    activeOptionType = null;
    renamingOptionIndex = -1;
    optionsModalError.textContent = "";
    if (categoryModal.classList.contains("hidden") && photoLightboxModal.classList.contains("hidden")) {
      document.body.classList.remove("modal-open");
    }
  }

  function getActiveOptionContext() {
    if (activeOptionType === "category") {
      return {
        list: categories,
        storageKey: CATEGORIES_STORAGE_KEY,
        selectEl: categorySelect,
        isCategory: true,
      };
    }
    return {
      list: paymentMethods,
      storageKey: PAYMENTS_STORAGE_KEY,
      selectEl: paymentSelect,
      isCategory: false,
    };
  }

  function renderOptionsManageList() {
    const { list, isCategory } = getActiveOptionContext();
    optionsManageList.innerHTML = "";

    list.forEach((opt, index) => {
      const li = document.createElement("li");
      li.className = "options-manage-item";
      li.dataset.index = String(index);

      if (index === renamingOptionIndex) {
        li.classList.add("is-renaming");
        const input = document.createElement("input");
        input.type = "text";
        input.className = "options-rename-input";
        input.value = opt;
        input.maxLength = 20;
        input.setAttribute("aria-label", `重新命名 ${opt}`);

        const actions = document.createElement("div");
        actions.className = "options-item-actions";

        const saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.className = "btn-save";
        saveBtn.dataset.action = "save-rename";
        saveBtn.textContent = "儲存";

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn-cancel";
        cancelBtn.dataset.action = "cancel-rename";
        cancelBtn.textContent = "取消";

        actions.append(saveBtn, cancelBtn);
        li.append(input, actions);
      } else {
        const left = document.createElement("div");
        left.className = "options-item-left";

        if (isCategory) {
          const dot = document.createElement("span");
          dot.className = "category-dot";
          dot.style.backgroundColor = getCategoryColor(opt);
          left.appendChild(dot);
        }

        const label = document.createElement("span");
        label.className = "options-item-name";
        label.textContent = opt;
        left.appendChild(label);

        const actions = document.createElement("div");
        actions.className = "options-item-actions";

        const renameBtn = document.createElement("button");
        renameBtn.type = "button";
        renameBtn.className = "btn-edit";
        renameBtn.dataset.action = "rename";
        renameBtn.textContent = "重新命名";

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "btn-delete";
        deleteBtn.dataset.action = "delete";
        deleteBtn.textContent = "刪除";

        actions.append(renameBtn, deleteBtn);
        li.append(left, actions);
      }

      optionsManageList.appendChild(li);
    });
  }

  function handleAddOptionInModal() {
    if (!activeOptionType) return;
    optionsModalError.textContent = "";

    const value = optionsNewInput.value.trim();
    if (!value) {
      optionsModalError.textContent = "請輸入選項名稱。";
      optionsNewInput.focus();
      return;
    }

    const { list, storageKey, selectEl } = getActiveOptionContext();
    if (list.includes(value)) {
      optionsModalError.textContent = `「${value}」已經存在於選單中了。`;
      optionsNewInput.focus();
      return;
    }

    list.push(value);
    saveOptionList(storageKey, list);
    renderSelectOptions(selectEl, list, value);
    optionsNewInput.value = "";
    renderOptionsManageList();
    render();
    optionsNewInput.focus();
  }

  function handleOptionsListClick(event) {
    const btn = event.target.closest("button[data-action]");
    if (!btn || !activeOptionType) return;

    const li = btn.closest(".options-manage-item");
    if (!li) return;
    const index = Number(li.dataset.index);
    const action = btn.dataset.action;
    const { list, storageKey, selectEl } = getActiveOptionContext();
    optionsModalError.textContent = "";

    if (action === "rename") {
      renamingOptionIndex = index;
      renderOptionsManageList();
      const input = optionsManageList.querySelector(".options-rename-input");
      if (input) {
        input.focus();
        input.select();
      }
      return;
    }

    if (action === "cancel-rename") {
      renamingOptionIndex = -1;
      renderOptionsManageList();
      return;
    }

    if (action === "save-rename") {
      commitOptionRename(li, index);
      return;
    }

    if (action === "delete") {
      if (list.length <= 1) {
        optionsModalError.textContent = "至少需要保留一個選項，無法全部刪除。";
        return;
      }
      const removed = list[index];
      list.splice(index, 1);
      if (renamingOptionIndex === index) {
        renamingOptionIndex = -1;
      } else if (renamingOptionIndex > index) {
        renamingOptionIndex -= 1;
      }
      saveOptionList(storageKey, list);
      const nextSelected = selectEl.value === removed ? list[0] : selectEl.value;
      renderSelectOptions(selectEl, list, nextSelected);
      renderOptionsManageList();
      render();
    }
  }

  function handleOptionsListKeydown(event) {
    const input = event.target.closest(".options-rename-input");
    if (!input) return;
    const li = input.closest(".options-manage-item");
    if (!li) return;

    if (event.key === "Enter") {
      event.preventDefault();
      commitOptionRename(li, Number(li.dataset.index));
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      renamingOptionIndex = -1;
      optionsModalError.textContent = "";
      renderOptionsManageList();
    }
  }

  function commitOptionRename(li, index) {
    const input = li.querySelector(".options-rename-input");
    if (!input || !activeOptionType) return;

    const { list, storageKey, selectEl, isCategory } = getActiveOptionContext();
    const oldName = list[index];
    const newName = input.value.trim();

    if (!newName) {
      optionsModalError.textContent = "選項名稱不能為空白。";
      input.focus();
      return;
    }

    if (newName !== oldName && list.includes(newName)) {
      optionsModalError.textContent = `「${newName}」已經存在於選單中了。`;
      input.focus();
      return;
    }

    if (newName !== oldName) {
      list[index] = newName;
      saveOptionList(storageKey, list);

      // 同步更新既有支出紀錄中的對應名稱，保持統計與列表一致
      let expensesChanged = false;
      const now = Date.now();
      expenses.forEach((item) => {
        if (isCategory && item.category === oldName) {
          item.category = newName;
          item.updatedAt = now;
          expensesChanged = true;
        } else if (!isCategory && item.payment === oldName) {
          item.payment = newName;
          item.updatedAt = now;
          expensesChanged = true;
        }
      });
      if (expensesChanged) {
        saveExpenses();
      }

      const nextSelected = selectEl.value === oldName ? newName : selectEl.value;
      renderSelectOptions(selectEl, list, nextSelected);
    }

    renamingOptionIndex = -1;
    optionsModalError.textContent = "";
    renderOptionsManageList();
    render();
  }

  function getCategoryColor(category) {
    if (CATEGORY_COLORS[category]) {
      return CATEGORY_COLORS[category];
    }
    const idx = categories.indexOf(category);
    const colorIdx = idx >= 0 ? idx % EXTRA_CATEGORY_COLORS.length : 0;
    return EXTRA_CATEGORY_COLORS[colorIdx];
  }

  // ===== 月預算／月收入存取與狀態 =====

  function loadBudgetMode() {
    try {
      const saved = localStorage.getItem(BUDGET_MODE_STORAGE_KEY);
      return saved === "income" ? "income" : "budget";
    } catch {
      return "budget";
    }
  }

  function saveBudgetMode() {
    try {
      localStorage.setItem(BUDGET_MODE_STORAGE_KEY, budgetMode);
    } catch {
      // 忽略本地儲存錯誤
    }
    if (window.ExpenseSync) {
      window.ExpenseSync.touchSetting("budgetMode");
      window.ExpenseSync.scheduleSync();
    }
  }

  function setBudgetMode(mode) {
    if (budgetMode === mode) return;
    budgetMode = mode === "income" ? "income" : "budget";
    saveBudgetMode();
    const total = getMonthlyExpenses().reduce((sum, item) => sum + item.amount, 0);
    updateBudgetUI(total, false);
  }

  function loadMonthlyBudgets() {
    try {
      const raw = localStorage.getItem(MONTHLY_BUDGETS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      const cleaned = {};
      Object.entries(parsed).forEach(([ym, val]) => {
        const num = Number(val);
        if (/^\d{4}-\d{2}$/.test(ym) && Number.isFinite(num) && num > 0) {
          cleaned[ym] = Math.round(num * 100) / 100;
        }
      });
      return cleaned;
    } catch {
      return {};
    }
  }

  function saveMonthlyBudgets() {
    try {
      localStorage.setItem(MONTHLY_BUDGETS_STORAGE_KEY, JSON.stringify(monthlyBudgets));
    } catch {
      // 忽略本地儲存錯誤
    }
    if (window.ExpenseSync) {
      window.ExpenseSync.touchSetting("monthlyBudgets");
      window.ExpenseSync.scheduleSync();
    }
  }

  function handleBudgetInput() {
    const raw = monthlyBudgetInput.value.trim();
    const num = raw === "" ? NaN : Number(raw);
    if (Number.isFinite(num) && num > 0) {
      monthlyBudgets[selectedMonth] = Math.round(num * 100) / 100;
    } else {
      delete monthlyBudgets[selectedMonth];
    }
    saveMonthlyBudgets();

    const total = getMonthlyExpenses().reduce((sum, item) => sum + item.amount, 0);
    updateBudgetUI(total, false);
  }

  function handleClearBudget() {
    delete monthlyBudgets[selectedMonth];
    saveMonthlyBudgets();
    monthlyBudgetInput.value = "";
    const total = getMonthlyExpenses().reduce((sum, item) => sum + item.amount, 0);
    updateBudgetUI(total, false);
    monthlyBudgetInput.focus();
  }

  function updateBudgetUI(total, syncInput = true) {
    const isIncome = budgetMode === "income";
    const budget = monthlyBudgets[selectedMonth];
    const hasBudget = Number.isFinite(budget) && budget > 0;

    budgetModeBudgetBtn.classList.toggle("is-active", !isIncome);
    budgetModeBudgetBtn.setAttribute("aria-pressed", String(!isIncome));
    budgetModeIncomeBtn.classList.toggle("is-active", isIncome);
    budgetModeIncomeBtn.setAttribute("aria-pressed", String(isIncome));

    monthlyBudgetInput.placeholder = isIncome ? "輸入本月收入（選填）" : "輸入本月預算（選填）";
    monthlyBudgetInput.setAttribute("aria-label", isIncome ? "輸入本月收入金額" : "輸入本月預算金額");

    if (syncInput) {
      monthlyBudgetInput.value = hasBudget ? String(budget) : "";
    }

    budgetClearBtn.classList.toggle("hidden", !hasBudget);

    if (!hasBudget) {
      totalBanner.classList.remove("is-over-budget");
      budgetStatusEl.classList.add("hidden");
      budgetStatusEl.classList.remove("is-over");
      budgetStatusEl.textContent = "";
      return;
    }

    const diff = Math.round((budget - total) * 100) / 100;
    const isOver = total > budget;

    totalBanner.classList.toggle("is-over-budget", isOver);
    budgetStatusEl.classList.remove("hidden");
    budgetStatusEl.classList.toggle("is-over", isOver);

    if (isOver) {
      budgetStatusEl.textContent = isIncome
        ? `本月支出已超出收入 ${formatCurrency(Math.abs(diff))}`
        : `已超出本月預算 ${formatCurrency(Math.abs(diff))}`;
    } else {
      budgetStatusEl.textContent = isIncome
        ? `本月結餘 ${formatCurrency(diff)}`
        : `本月剩餘預算 ${formatCurrency(diff)}`;
    }
  }

  // ===== 資料存取 =====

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

  function handleExportBackup() {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      ownerName,
      budgetMode,
      monthlyBudgets,
      categories,
      paymentMethods,
      expenses,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${ownerName || "我的"}記帳備份_${getTodayDateString()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function handleImportBackup(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const importedExpenses = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed.expenses)
            ? parsed.expenses
            : null;

        if (!importedExpenses) {
          alert("這不是有效的記帳備份檔案，請確認選擇的是 .json 備份檔。");
          return;
        }

        // 若尚未自訂名稱且備份檔含名稱，則一併還原
        if (!ownerName && parsed && typeof parsed.ownerName === "string" && parsed.ownerName.trim()) {
          saveOwnerName(parsed.ownerName);
        }

        // 合併月預算／月收入設定（不覆蓋已設定的月份）
        if (parsed && (parsed.budgetMode === "budget" || parsed.budgetMode === "income") && Object.keys(monthlyBudgets).length === 0) {
          budgetMode = parsed.budgetMode;
          saveBudgetMode();
        }
        if (parsed && parsed.monthlyBudgets && typeof parsed.monthlyBudgets === "object" && !Array.isArray(parsed.monthlyBudgets)) {
          let budgetChanged = false;
          Object.entries(parsed.monthlyBudgets).forEach(([ym, val]) => {
            const num = Number(val);
            if (/^\d{4}-\d{2}$/.test(ym) && Number.isFinite(num) && num > 0 && !monthlyBudgets[ym]) {
              monthlyBudgets[ym] = Math.round(num * 100) / 100;
              budgetChanged = true;
            }
          });
          if (budgetChanged) {
            saveMonthlyBudgets();
          }
        }

        // 合併自訂類別與支付方式
        if (parsed && Array.isArray(parsed.categories)) {
          let catChanged = false;
          parsed.categories.forEach((cat) => {
            if (typeof cat === "string" && cat.trim() && !categories.includes(cat.trim())) {
              categories.push(cat.trim());
              catChanged = true;
            }
          });
          if (catChanged) {
            saveOptionList(CATEGORIES_STORAGE_KEY, categories);
            renderSelectOptions(categorySelect, categories);
          }
        }

        if (parsed && Array.isArray(parsed.paymentMethods)) {
          let payChanged = false;
          parsed.paymentMethods.forEach((pay) => {
            if (typeof pay === "string" && pay.trim() && !paymentMethods.includes(pay.trim())) {
              paymentMethods.push(pay.trim());
              payChanged = true;
            }
          });
          if (payChanged) {
            saveOptionList(PAYMENTS_STORAGE_KEY, paymentMethods);
            renderSelectOptions(paymentSelect, paymentMethods);
          }
        }

        // 安全合併支出紀錄（不覆蓋已有紀錄，自動略過相同 ID）
        const existingIds = new Set(expenses.map((item) => item.id));
        const validNewItems = [];
        let skipped = 0;

        importedExpenses.forEach((rawItem) => {
          if (!rawItem || typeof rawItem !== "object") return;
          const title = typeof rawItem.title === "string" ? rawItem.title.trim() : "";
          const amount = Number(rawItem.amount);
          const date = typeof rawItem.date === "string" ? rawItem.date.trim() : "";
          if (!title || !Number.isFinite(amount) || amount < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return;
          }

          const id = typeof rawItem.id === "string" && rawItem.id ? rawItem.id : generateId();
          if (existingIds.has(id)) {
            skipped += 1;
            return;
          }

          existingIds.add(id);
          const createdTs = Number(rawItem.createdAt) || Date.now();
          validNewItems.push({
            id,
            title,
            amount: Math.round(amount * 100) / 100,
            date,
            category: typeof rawItem.category === "string" && rawItem.category.trim() ? rawItem.category.trim() : "其他",
            payment: typeof rawItem.payment === "string" && rawItem.payment.trim() ? rawItem.payment.trim() : "現金",
            note: typeof rawItem.note === "string" ? rawItem.note : "",
            photo: typeof rawItem.photo === "string" ? rawItem.photo : "",
            createdAt: createdTs,
            updatedAt: Number(rawItem.updatedAt) || createdTs,
          });
        });

        const prevLength = expenses.length;
        expenses = [...expenses, ...validNewItems];
        if (!saveExpenses()) {
          expenses = expenses.slice(0, prevLength);
          alert("瀏覽器儲存空間不足，匯入失敗。");
          return;
        }

        render();
        alert(`匯入完成！新增了 ${validNewItems.length} 筆支出紀錄${skipped > 0 ? `（已略過 ${skipped} 筆重複紀錄）` : ""}。`);
      } catch {
        alert("讀取備份檔失敗，請確認檔案格式是否正確。");
      } finally {
        event.target.value = "";
      }
    };

    reader.onerror = () => {
      alert("無法讀取選擇的檔案，請重試。");
      event.target.value = "";
    };

    reader.readAsText(file, "utf-8");
  }

  function saveExpenses() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
      if (window.ExpenseSync) {
        window.ExpenseSync.scheduleSync();
      }
      return true;
    } catch {
      formError.textContent = "瀏覽器儲存空間不足，無法寫入（建議移除部分舊照片或使用較小的圖片）。";
      return false;
    }
  }

  // ===== 圖片壓縮處理 =====

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("請選擇圖片檔案"));
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => reject(new Error("讀取圖片失敗"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("無法解析這張圖片"));
        img.onload = () => {
          const maxSize = 800;
          let { width, height } = img;
          if (width > maxSize || height > maxSize) {
            if (width >= height) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            } else {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleFormPhotoSelect(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    formError.textContent = "";

    try {
      pendingPhotoDataUrl = await compressImageFile(file);
      photoPreviewImg.src = pendingPhotoDataUrl;
      photoPreviewBox.classList.remove("hidden");
    } catch (err) {
      formError.textContent = err.message || "照片處理失敗，請換一張圖片再試。";
    } finally {
      event.target.value = "";
    }
  }

  function clearFormPhoto() {
    pendingPhotoDataUrl = "";
    photoPreviewImg.removeAttribute("src");
    photoPreviewBox.classList.add("hidden");
    photoFileInput.value = "";
    photoCameraInput.value = "";
  }

  // ===== 日期與格式化工具 =====

  function getTodayDateString() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getCurrentYearMonth() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
  }

  function getInitialYearMonth() {
    const params = new URLSearchParams(window.location.search);
    const monthParam = params.get("month");
    if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      return monthParam;
    }
    return getCurrentYearMonth();
  }

  function formatYearMonthLabel(ym) {
    const [year, month] = ym.split("-");
    return `${year} 年 ${Number(month)} 月 總支出`;
  }

  function formatCurrency(value) {
    const isInteger = Number.isInteger(value);
    const formatted = value.toLocaleString("zh-TW", {
      minimumFractionDigits: isInteger ? 0 : 1,
      maximumFractionDigits: 2,
    });
    return `NT$ ${formatted}`;
  }

  function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `exp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  // ===== 事件處理 =====

  function handleAddExpense(event) {
    event.preventDefault();
    formError.textContent = "";

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const date = dateInput.value;
    const category = categorySelect.value;
    const payment = paymentSelect.value;
    const note = noteInput.value.trim();

    if (!title) {
      formError.textContent = "請輸入支出項目。";
      titleInput.focus();
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      formError.textContent = "請輸入大於 0 的正確金額。";
      amountInput.focus();
      return;
    }

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      formError.textContent = "請選擇有效的日期。";
      dateInput.focus();
      return;
    }

    const now = Date.now();
    const newExpense = {
      id: generateId(),
      title,
      amount: Math.round(amount * 100) / 100,
      date,
      category,
      payment,
      note,
      photo: pendingPhotoDataUrl || "",
      createdAt: now,
      updatedAt: now,
    };

    expenses.push(newExpense);
    if (!saveExpenses()) {
      expenses.pop();
      return;
    }

    // 自動切換至該筆支出所屬月份，讓使用者立即看到新增結果
    const expenseMonth = date.slice(0, 7);
    if (expenseMonth !== selectedMonth) {
      selectedMonth = expenseMonth;
      monthPicker.value = selectedMonth;
    }

    // 清空文字、金額與照片欄位，保留日期、類別與支付方式方便連續記帳
    titleInput.value = "";
    amountInput.value = "";
    noteInput.value = "";
    clearFormPhoto();
    titleInput.focus();

    render();
  }

  function handleMonthChange() {
    if (monthPicker.value) {
      editingId = null;
      selectedMonth = monthPicker.value;
      render();
    }
  }

  function shiftMonth(delta) {
    editingId = null;
    const [yearStr, monthStr] = selectedMonth.split("-");
    const date = new Date(Number(yearStr), Number(monthStr) - 1 + delta, 1);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    selectedMonth = `${y}-${m}`;
    monthPicker.value = selectedMonth;
    render();
  }

  function handleTableClick(event) {
    const photoBtn = event.target.closest(".record-photo-btn");
    if (photoBtn) {
      const item = expenses.find((entry) => entry.id === photoBtn.dataset.id);
      if (item && item.photo) {
        openPhotoLightbox(item.photo, item.title, `${item.date} ・ ${formatCurrency(item.amount)}`);
      }
      return;
    }

    const inlineRemovePhotoBtn = event.target.closest(".btn-inline-photo-remove");
    if (inlineRemovePhotoBtn) {
      editingPhotoDataUrl = "";
      const tr = inlineRemovePhotoBtn.closest("tr");
      if (tr) updateInlinePhotoPreview(tr, "");
      return;
    }

    const saveBtn = event.target.closest(".btn-save");
    if (saveBtn) {
      saveInlineEdit(saveBtn.closest("tr"), saveBtn.dataset.id);
      return;
    }

    const cancelBtn = event.target.closest(".btn-cancel");
    if (cancelBtn) {
      editingId = null;
      editingPhotoDataUrl = "";
      render();
      return;
    }

    const editBtn = event.target.closest(".btn-edit");
    if (editBtn) {
      editingId = editBtn.dataset.id;
      const target = expenses.find((entry) => entry.id === editingId);
      editingPhotoDataUrl = (target && target.photo) || "";
      render();
      const titleEl = recordsTbody.querySelector("tr.is-editing .inline-title");
      if (titleEl) {
        titleEl.focus();
        titleEl.select();
      }
      return;
    }

    const deleteBtn = event.target.closest(".btn-delete");
    if (!deleteBtn) return;

    const target = expenses.find((item) => item.id === deleteBtn.dataset.id);
    if (target) {
      openDeleteConfirmModal(target);
    }
  }

  function openDeleteConfirmModal(item) {
    pendingDeleteId = item.id;
    deleteTargetTitle.textContent = item.title;
    deleteTargetMeta.textContent = `${item.date} ・ ${item.category} ・ ${formatCurrency(item.amount)}`;
    deleteConfirmModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    deleteModalBackBtn.focus();
  }

  function closeDeleteConfirmModal() {
    pendingDeleteId = null;
    deleteConfirmModal.classList.add("hidden");
    if (
      categoryModal.classList.contains("hidden") &&
      optionsModal.classList.contains("hidden") &&
      ownerModal.classList.contains("hidden") &&
      photoLightboxModal.classList.contains("hidden")
    ) {
      document.body.classList.remove("modal-open");
    }
  }

  function confirmDeleteExpense() {
    if (!pendingDeleteId) {
      closeDeleteConfirmModal();
      return;
    }

    const id = pendingDeleteId;
    if (editingId === id) {
      editingId = null;
      editingPhotoDataUrl = "";
    }
    if (window.ExpenseSync) {
      window.ExpenseSync.recordDeletion(id);
    }
    expenses = expenses.filter((item) => item.id !== id);
    saveExpenses();
    closeDeleteConfirmModal();
    render();
  }

  async function handleTableChange(event) {
    const fileInput = event.target.closest(".inline-photo-input");
    if (!fileInput) return;
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;

    try {
      editingPhotoDataUrl = await compressImageFile(file);
      const tr = fileInput.closest("tr");
      if (tr) updateInlinePhotoPreview(tr, editingPhotoDataUrl);
    } catch {
      alert("照片處理失敗，請換一張圖片再試。");
    } finally {
      fileInput.value = "";
    }
  }

  function updateInlinePhotoPreview(tr, dataUrl) {
    const previewImg = tr.querySelector(".inline-photo-thumb");
    const removeBtn = tr.querySelector(".btn-inline-photo-remove");
    if (dataUrl) {
      previewImg.src = dataUrl;
      previewImg.classList.remove("hidden");
      removeBtn.classList.remove("hidden");
    } else {
      previewImg.removeAttribute("src");
      previewImg.classList.add("hidden");
      removeBtn.classList.add("hidden");
    }
  }

  function handleModalPhotoClick(event) {
    const photoBtn = event.target.closest(".record-photo-btn");
    if (!photoBtn) return;
    const item = expenses.find((entry) => entry.id === photoBtn.dataset.id);
    if (item && item.photo) {
      openPhotoLightbox(item.photo, item.title, `${item.date} ・ ${formatCurrency(item.amount)}`);
    }
  }

  function handleTableKeydown(event) {
    const tr = event.target.closest("tr.is-editing");
    if (!tr) return;

    if (event.key === "Enter") {
      event.preventDefault();
      saveInlineEdit(tr, tr.dataset.id);
    } else if (event.key === "Escape") {
      event.preventDefault();
      editingId = null;
      render();
    }
  }

  function saveInlineEdit(tr, id) {
    if (!tr || !id) return;

    const dateEl = tr.querySelector(".inline-date");
    const titleEl = tr.querySelector(".inline-title");
    const categoryEl = tr.querySelector(".inline-category");
    const paymentEl = tr.querySelector(".inline-payment");
    const amountEl = tr.querySelector(".inline-amount");
    const noteEl = tr.querySelector(".inline-note");

    const date = dateEl.value;
    const title = titleEl.value.trim();
    const category = categoryEl.value;
    const payment = paymentEl.value;
    const amountRaw = amountEl.value.trim();
    const amount = amountRaw === "" ? NaN : Number(amountRaw);
    const note = noteEl.value.trim();

    [dateEl, titleEl, amountEl].forEach((el) => el.classList.remove("is-invalid"));

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      dateEl.classList.add("is-invalid");
      dateEl.focus();
      return;
    }

    if (!title) {
      titleEl.classList.add("is-invalid");
      titleEl.focus();
      return;
    }

    if (!Number.isFinite(amount) || amount < 0) {
      amountEl.classList.add("is-invalid");
      amountEl.focus();
      return;
    }

    const target = expenses.find((item) => item.id === id);
    if (!target) return;

    const prevSnapshot = { ...target };
    target.date = date;
    target.title = title;
    target.category = category;
    target.payment = payment;
    target.amount = Math.round(amount * 100) / 100;
    target.note = note;
    target.photo = editingPhotoDataUrl || "";
    target.updatedAt = Date.now();

    if (!saveExpenses()) {
      Object.assign(target, prevSnapshot);
      return;
    }

    editingId = null;
    editingPhotoDataUrl = "";
    render();
  }

  // ===== 畫面渲染 =====

  function getMonthlyExpenses() {
    return expenses
      .filter((item) => item.date.startsWith(selectedMonth))
      .sort((a, b) => {
        if (a.date !== b.date) {
          return b.date.localeCompare(a.date);
        }
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }

  function render() {
    const monthlyExpenses = getMonthlyExpenses();
    const total = monthlyExpenses.reduce((sum, item) => sum + item.amount, 0);

    selectedMonthLabel.textContent = formatYearMonthLabel(selectedMonth);
    monthlyTotalEl.textContent = formatCurrency(total);
    updateBudgetUI(total, true);
    recordsCount.textContent = `共 ${monthlyExpenses.length} 筆`;
    if (calendarLink) {
      calendarLink.href = `calendar.html?month=${encodeURIComponent(selectedMonth)}`;
    }

    renderStatsAndPie(monthlyExpenses, total);
    renderRecordsTable(monthlyExpenses);
  }

  function renderStatsAndPie(monthlyExpenses, total) {
    pieTooltip.classList.add("hidden");

    if (monthlyExpenses.length === 0 || total <= 0) {
      statsEmpty.classList.remove("hidden");
      statsContent.classList.add("hidden");
      pieChartSvg.innerHTML = "";
      categoryList.innerHTML = "";
      return;
    }

    statsEmpty.classList.add("hidden");
    statsContent.classList.remove("hidden");

    // 依類別彙整
    const totalsByCategory = new Map();
    for (const item of monthlyExpenses) {
      const current = totalsByCategory.get(item.category) || 0;
      totalsByCategory.set(item.category, current + item.amount);
    }

    const orderedCategories = [
      ...categories,
      ...[...totalsByCategory.keys()].filter((cat) => !categories.includes(cat)),
    ];

    const breakdown = orderedCategories
      .filter((cat) => totalsByCategory.has(cat))
      .map((cat) => {
        const amount = totalsByCategory.get(cat);
        return {
          category: cat,
          amount,
          percent: (amount / total) * 100,
          color: getCategoryColor(cat),
        };
      })
      .sort((a, b) => b.amount - a.amount);

    renderPieChart(breakdown);
    renderCategoryList(breakdown);
  }

  function renderPieChart(breakdown) {
    const svgNS = "http://www.w3.org/2000/svg";
    pieChartSvg.innerHTML = "";

    const cx = 120;
    const cy = 120;
    const r = 104;

    if (breakdown.length === 1) {
      const item = breakdown[0];
      const circle = document.createElementNS(svgNS, "circle");
      circle.setAttribute("cx", String(cx));
      circle.setAttribute("cy", String(cy));
      circle.setAttribute("r", String(r));
      circle.setAttribute("fill", item.color);
      circle.setAttribute("class", "pie-slice");
      circle.dataset.category = item.category;
      attachSliceHover(circle, item);
      pieChartSvg.appendChild(circle);
      return;
    }

    let currentAngle = -Math.PI / 2;

    breakdown.forEach((item) => {
      const sliceAngle = (item.percent / 100) * Math.PI * 2;
      const endAngle = currentAngle + sliceAngle;

      const x1 = cx + r * Math.cos(currentAngle);
      const y1 = cy + r * Math.sin(currentAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArcFlag = sliceAngle > Math.PI ? 1 : 0;

      const d = [
        `M ${cx} ${cy}`,
        `L ${x1.toFixed(2)} ${y1.toFixed(2)}`,
        `A ${r} ${r} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
        "Z",
      ].join(" ");

      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", item.color);
      path.setAttribute("stroke", "#FAF9F6");
      path.setAttribute("stroke-width", "2");
      path.setAttribute("class", "pie-slice");
      path.dataset.category = item.category;

      attachSliceHover(path, item);
      pieChartSvg.appendChild(path);

      currentAngle = endAngle;
    });
  }

  function attachSliceHover(element, item) {
    element.addEventListener("mouseenter", () => highlightCategory(item.category, item));
    element.addEventListener("mouseleave", clearHighlight);
    element.addEventListener("click", () => openCategoryModal(item.category));
  }

  function renderCategoryList(breakdown) {
    categoryList.innerHTML = "";

    breakdown.forEach((item) => {
      const li = document.createElement("li");
      li.className = "category-item";
      li.dataset.category = item.category;

      const left = document.createElement("div");
      left.className = "category-left";

      const dot = document.createElement("span");
      dot.className = "category-dot";
      dot.style.backgroundColor = item.color;

      const name = document.createElement("span");
      name.className = "category-name";
      name.textContent = item.category;

      left.append(dot, name);

      const right = document.createElement("div");
      right.className = "category-right";

      const amount = document.createElement("span");
      amount.className = "category-amount";
      amount.textContent = formatCurrency(item.amount);

      const percent = document.createElement("span");
      percent.className = "category-percent";
      percent.textContent = `${item.percent.toFixed(1)}%`;

      right.append(amount, percent);
      li.append(left, right);

      li.setAttribute("role", "button");
      li.setAttribute("tabindex", "0");
      li.setAttribute("aria-label", `查看 ${item.category} 類別支出明細`);
      li.addEventListener("mouseenter", () => highlightCategory(item.category, item));
      li.addEventListener("mouseleave", clearHighlight);
      li.addEventListener("click", () => openCategoryModal(item.category));
      li.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openCategoryModal(item.category);
        }
      });

      categoryList.appendChild(li);
    });
  }

  function highlightCategory(category, item) {
    pieChartSvg.querySelectorAll(".pie-slice").forEach((el) => {
      el.classList.toggle("active", el.dataset.category === category);
    });
    categoryList.querySelectorAll(".category-item").forEach((el) => {
      el.classList.toggle("active", el.dataset.category === category);
    });

    pieTooltip.textContent = `${item.category}：${formatCurrency(item.amount)} (${item.percent.toFixed(1)}%)`;
    pieTooltip.classList.remove("hidden");
  }

  function clearHighlight() {
    pieChartSvg.querySelectorAll(".pie-slice.active").forEach((el) => el.classList.remove("active"));
    categoryList.querySelectorAll(".category-item.active").forEach((el) => el.classList.remove("active"));
    pieTooltip.classList.add("hidden");
  }

  // ===== 類別明細彈出視窗 =====

  function openCategoryModal(category) {
    const items = getMonthlyExpenses().filter((item) => item.category === category);
    const categoryTotal = items.reduce((sum, item) => sum + item.amount, 0);
    const [year, month] = selectedMonth.split("-");

    modalCategoryDot.style.backgroundColor = getCategoryColor(category);
    modalTitle.textContent = `${category} 支出明細`;
    modalSubtitle.textContent = `${year} 年 ${Number(month)} 月 ・ 共 ${items.length} 筆`;

    modalTbody.innerHTML = "";
    const fragment = document.createDocumentFragment();

    items.forEach((item) => {
      const tr = document.createElement("tr");

      const tdDate = document.createElement("td");
      tdDate.className = "cell-date";
      tdDate.textContent = item.date;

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
        tdPhoto.appendChild(createPhotoThumbButton(item));
      } else {
        tdPhoto.textContent = "—";
      }

      tr.append(tdDate, tdTitle, tdPayment, tdAmount, tdNote, tdPhoto);
      fragment.appendChild(tr);
    });

    modalTbody.appendChild(fragment);
    modalTotalLabel.textContent = `${category} 總支出`;
    modalTotalAmount.textContent = formatCurrency(categoryTotal);

    categoryModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    modalCloseBtn.focus();
  }

  function closeCategoryModal() {
    categoryModal.classList.add("hidden");
    if (photoLightboxModal.classList.contains("hidden")) {
      document.body.classList.remove("modal-open");
    }
  }

  function openPhotoLightbox(src, title, subtitle) {
    lightboxTitle.textContent = title || "支出照片";
    lightboxSubtitle.textContent = subtitle || "";
    lightboxImg.src = src;
    photoLightboxModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    lightboxCloseBtn.focus();
  }

  function closePhotoLightbox() {
    photoLightboxModal.classList.add("hidden");
    lightboxImg.removeAttribute("src");
    if (categoryModal.classList.contains("hidden")) {
      document.body.classList.remove("modal-open");
    }
  }

  function createPhotoThumbButton(item) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "record-photo-btn";
    btn.dataset.id = item.id;
    btn.title = `查看「${item.title}」的照片`;
    btn.setAttribute("aria-label", `查看 ${item.title} 的照片`);

    const img = document.createElement("img");
    img.src = item.photo;
    img.alt = `${item.title} 照片`;
    img.className = "record-photo-thumb";
    btn.appendChild(img);
    return btn;
  }

  function renderRecordsTable(monthlyExpenses) {
    recordsTbody.innerHTML = "";

    if (monthlyExpenses.length === 0) {
      recordsEmpty.classList.remove("hidden");
      recordsTableWrapper.classList.add("hidden");
      return;
    }

    recordsEmpty.classList.add("hidden");
    recordsTableWrapper.classList.remove("hidden");

    const fragment = document.createDocumentFragment();

    monthlyExpenses.forEach((item) => {
      if (item.id === editingId) {
        fragment.appendChild(createEditableRow(item));
        return;
      }

      const tr = document.createElement("tr");

      // 日期
      const tdDate = document.createElement("td");
      tdDate.className = "cell-date";
      tdDate.textContent = item.date;

      // 項目
      const tdTitle = document.createElement("td");
      tdTitle.className = "cell-title";
      tdTitle.textContent = item.title;

      // 類別
      const tdCategory = document.createElement("td");
      const catTag = document.createElement("span");
      catTag.className = "category-tag";
      const catDot = document.createElement("span");
      catDot.className = "category-dot";
      catDot.style.backgroundColor = getCategoryColor(item.category);
      catTag.append(catDot, document.createTextNode(item.category));
      tdCategory.appendChild(catTag);

      // 支付方式
      const tdPayment = document.createElement("td");
      const payBadge = document.createElement("span");
      payBadge.className = "payment-badge";
      payBadge.textContent = item.payment;
      tdPayment.appendChild(payBadge);

      // 金額
      const tdAmount = document.createElement("td");
      tdAmount.className = "cell-amount";
      tdAmount.textContent = formatCurrency(item.amount);

      // 備註
      const tdNote = document.createElement("td");
      tdNote.className = "cell-note";
      tdNote.textContent = item.note || "—";

      // 照片
      const tdPhoto = document.createElement("td");
      tdPhoto.className = "cell-photo";
      if (item.photo) {
        tdPhoto.appendChild(createPhotoThumbButton(item));
      } else {
        tdPhoto.textContent = "—";
      }

      // 操作按鈕（編輯 + 刪除）
      const tdAction = document.createElement("td");
      tdAction.className = "cell-action";
      const actionGroup = document.createElement("div");
      actionGroup.className = "action-buttons";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-edit";
      editBtn.dataset.id = item.id;
      editBtn.textContent = "編輯";
      editBtn.setAttribute("aria-label", `編輯 ${item.title}`);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-delete";
      delBtn.dataset.id = item.id;
      delBtn.textContent = "刪除";
      delBtn.setAttribute("aria-label", `刪除 ${item.title}`);

      actionGroup.append(editBtn, delBtn);
      tdAction.appendChild(actionGroup);

      tr.append(tdDate, tdTitle, tdCategory, tdPayment, tdAmount, tdNote, tdPhoto, tdAction);
      fragment.appendChild(tr);
    });

    recordsTbody.appendChild(fragment);
  }

  function createEditableRow(item) {
    const tr = document.createElement("tr");
    tr.className = "is-editing";
    tr.dataset.id = item.id;

    // 日期
    const tdDate = document.createElement("td");
    const dateEl = document.createElement("input");
    dateEl.type = "date";
    dateEl.className = "inline-input inline-date";
    dateEl.value = item.date;
    dateEl.setAttribute("aria-label", "編輯日期");
    tdDate.appendChild(dateEl);

    // 項目
    const tdTitle = document.createElement("td");
    const titleEl = document.createElement("input");
    titleEl.type = "text";
    titleEl.className = "inline-input inline-title";
    titleEl.value = item.title;
    titleEl.maxLength = 60;
    titleEl.placeholder = "請輸入項目";
    titleEl.setAttribute("aria-label", "編輯項目");
    tdTitle.appendChild(titleEl);

    // 類別
    const tdCategory = document.createElement("td");
    const catSelect = document.createElement("select");
    catSelect.className = "inline-select inline-category";
    catSelect.setAttribute("aria-label", "編輯類別");
    const catOptions = categories.includes(item.category)
      ? categories
      : [...categories, item.category];
    catOptions.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      if (cat === item.category) opt.selected = true;
      catSelect.appendChild(opt);
    });
    tdCategory.appendChild(catSelect);

    // 支付方式
    const tdPayment = document.createElement("td");
    const paySelect = document.createElement("select");
    paySelect.className = "inline-select inline-payment";
    paySelect.setAttribute("aria-label", "編輯支付方式");
    const paymentOptions = paymentMethods.includes(item.payment)
      ? paymentMethods
      : [...paymentMethods, item.payment];
    paymentOptions.forEach((pay) => {
      const opt = document.createElement("option");
      opt.value = pay;
      opt.textContent = pay;
      if (pay === item.payment) opt.selected = true;
      paySelect.appendChild(opt);
    });
    tdPayment.appendChild(paySelect);

    // 金額
    const tdAmount = document.createElement("td");
    tdAmount.className = "cell-amount";
    const amountEl = document.createElement("input");
    amountEl.type = "number";
    amountEl.className = "inline-input inline-amount";
    amountEl.value = String(item.amount);
    amountEl.min = "0";
    amountEl.step = "any";
    amountEl.inputMode = "decimal";
    amountEl.setAttribute("aria-label", "編輯金額");
    tdAmount.appendChild(amountEl);

    // 備註
    const tdNote = document.createElement("td");
    const noteEl = document.createElement("input");
    noteEl.type = "text";
    noteEl.className = "inline-input inline-note";
    noteEl.value = item.note || "";
    noteEl.maxLength = 100;
    noteEl.placeholder = "備註（選填）";
    noteEl.setAttribute("aria-label", "編輯備註");
    tdNote.appendChild(noteEl);

    // 照片（行內上傳／拍照／移除）
    const tdPhoto = document.createElement("td");
    tdPhoto.className = "cell-photo";
    const photoWrap = document.createElement("div");
    photoWrap.className = "inline-photo-cell";

    const thumb = document.createElement("img");
    thumb.className = "inline-photo-thumb" + (editingPhotoDataUrl ? "" : " hidden");
    thumb.alt = "照片預覽";
    if (editingPhotoDataUrl) thumb.src = editingPhotoDataUrl;

    const btnRow = document.createElement("div");
    btnRow.className = "inline-photo-actions";

    const fileId = `inline-photo-file-${item.id}`;
    const fileLabel = document.createElement("label");
    fileLabel.htmlFor = fileId;
    fileLabel.className = "btn-inline-photo";
    fileLabel.title = "從裝置或雲端選擇照片";
    fileLabel.textContent = "🖼️";

    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.id = fileId;
    fileInput.accept = "image/*";
    fileInput.className = "sr-only inline-photo-input";

    const camId = `inline-photo-cam-${item.id}`;
    const camLabel = document.createElement("label");
    camLabel.htmlFor = camId;
    camLabel.className = "btn-inline-photo";
    camLabel.title = "立即拍照";
    camLabel.textContent = "📷";

    const camInput = document.createElement("input");
    camInput.type = "file";
    camInput.id = camId;
    camInput.accept = "image/*";
    camInput.capture = "environment";
    camInput.className = "sr-only inline-photo-input";

    const removePhotoBtn = document.createElement("button");
    removePhotoBtn.type = "button";
    removePhotoBtn.className = "btn-inline-photo-remove" + (editingPhotoDataUrl ? "" : " hidden");
    removePhotoBtn.title = "移除照片";
    removePhotoBtn.textContent = "✕";

    btnRow.append(fileLabel, fileInput, camLabel, camInput, removePhotoBtn);
    photoWrap.append(thumb, btnRow);
    tdPhoto.appendChild(photoWrap);

    // 儲存 / 取消
    const tdAction = document.createElement("td");
    tdAction.className = "cell-action";
    const actionGroup = document.createElement("div");
    actionGroup.className = "action-buttons";

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn-save";
    saveBtn.dataset.id = item.id;
    saveBtn.textContent = "儲存";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn-cancel";
    cancelBtn.textContent = "取消";

    actionGroup.append(saveBtn, cancelBtn);
    tdAction.appendChild(actionGroup);

    tr.append(tdDate, tdTitle, tdCategory, tdPayment, tdAmount, tdNote, tdPhoto, tdAction);
    return tr;
  }
})();
