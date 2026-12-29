(() => {
  "use strict";

  const SYNC_FILENAME = "expense-tracker-sync.json";
  const GIST_DESCRIPTION = "個人記帳網站 — 雲端同步資料（自動管理，請勿修改檔名）";
  const SYNC_CONFIG_KEY = "refurbished_chair_github_sync_v1";
  const DELETED_IDS_KEY = "refurbished_chair_deleted_ids_v1";
  const SETTINGS_META_KEY = "refurbished_chair_settings_meta_v1";

  const STORAGE_KEYS = {
    expenses: "refurbished_chair_expenses_v1",
    ownerName: "refurbished_chair_owner_name_v1",
    categories: "refurbished_chair_categories_v2",
    payments: "refurbished_chair_payments_v2",
    monthlyBudgets: "refurbished_chair_monthly_budgets_v1",
    budgetMode: "refurbished_chair_budget_mode_v1",
  };

  const TOMBSTONE_TTL_MS = 180 * 24 * 60 * 60 * 1000; // 180 天

  // ===== 本機同步設定與中繼資料 =====

  function loadConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CONFIG_KEY);
      if (!raw) return { token: "", gistId: "", username: "", lastSyncedAt: 0 };
      const parsed = JSON.parse(raw);
      return {
        token: typeof parsed.token === "string" ? parsed.token.trim() : "",
        gistId: typeof parsed.gistId === "string" ? parsed.gistId.trim() : "",
        username: typeof parsed.username === "string" ? parsed.username.trim() : "",
        lastSyncedAt: Number(parsed.lastSyncedAt) || 0,
      };
    } catch {
      return { token: "", gistId: "", username: "", lastSyncedAt: 0 };
    }
  }

  function saveConfig(config) {
    try {
      localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(config));
    } catch {
      // 忽略本地儲存錯誤
    }
  }

  function clearConfig() {
    try {
      localStorage.removeItem(SYNC_CONFIG_KEY);
    } catch {
      // 忽略錯誤
    }
  }

  function loadDeletedIds() {
    try {
      const raw = localStorage.getItem(DELETED_IDS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      return pruneDeletedIds(parsed);
    } catch {
      return {};
    }
  }

  function pruneDeletedIds(map) {
    const cutoff = Date.now() - TOMBSTONE_TTL_MS;
    const cleaned = {};
    Object.entries(map || {}).forEach(([id, ts]) => {
      const num = Number(ts);
      if (id && Number.isFinite(num) && num >= cutoff) {
        cleaned[id] = num;
      }
    });
    return cleaned;
  }

  function saveDeletedIds(map) {
    try {
      localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(pruneDeletedIds(map)));
    } catch {
      // 忽略錯誤
    }
  }

  function recordDeletion(id) {
    if (!id) return;
    const map = loadDeletedIds();
    map[id] = Date.now();
    saveDeletedIds(map);
  }

  function loadSettingsMeta() {
    try {
      const raw = localStorage.getItem(SETTINGS_META_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  function touchSetting(field) {
    const meta = loadSettingsMeta();
    meta[`${field}UpdatedAt`] = Date.now();
    try {
      localStorage.setItem(SETTINGS_META_KEY, JSON.stringify(meta));
    } catch {
      // 忽略錯誤
    }
  }

  function saveSettingsMeta(meta) {
    try {
      localStorage.setItem(SETTINGS_META_KEY, JSON.stringify(meta));
    } catch {
      // 忽略錯誤
    }
  }

  // ===== 讀取／寫入本機完整快照 =====

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function readLocalState() {
    const rawExpenses = readJson(STORAGE_KEYS.expenses, []);
    const expenses = Array.isArray(rawExpenses)
      ? rawExpenses.map((item) => ({
          ...item,
          updatedAt: Number(item.updatedAt || item.createdAt || 0),
        }))
      : [];

    const rawOwner = localStorage.getItem(STORAGE_KEYS.ownerName);
    const ownerName = typeof rawOwner === "string" ? rawOwner.trim() : "";
    const categories = readJson(STORAGE_KEYS.categories, null);
    const paymentMethods = readJson(STORAGE_KEYS.payments, null);
    const monthlyBudgets = readJson(STORAGE_KEYS.monthlyBudgets, {});
    const budgetMode = localStorage.getItem(STORAGE_KEYS.budgetMode) === "income" ? "income" : "budget";
    const meta = loadSettingsMeta();

    return {
      version: 2,
      expenses,
      deletedIds: loadDeletedIds(),
      settings: {
        ownerName,
        ownerNameUpdatedAt: Number(meta.ownerNameUpdatedAt) || (rawOwner !== null ? 1 : 0),
        categories: Array.isArray(categories) ? categories : null,
        categoriesUpdatedAt: Number(meta.categoriesUpdatedAt) || (Array.isArray(categories) ? 1 : 0),
        paymentMethods: Array.isArray(paymentMethods) ? paymentMethods : null,
        paymentMethodsUpdatedAt: Number(meta.paymentMethodsUpdatedAt) || (Array.isArray(paymentMethods) ? 1 : 0),
        budgetMode,
        budgetModeUpdatedAt: Number(meta.budgetModeUpdatedAt) || (localStorage.getItem(STORAGE_KEYS.budgetMode) ? 1 : 0),
        monthlyBudgets:
          monthlyBudgets && typeof monthlyBudgets === "object" && !Array.isArray(monthlyBudgets)
            ? monthlyBudgets
            : {},
        monthlyBudgetsUpdatedAt:
          Number(meta.monthlyBudgetsUpdatedAt) ||
          (monthlyBudgets && Object.keys(monthlyBudgets).length > 0 ? 1 : 0),
      },
    };
  }

  function writeLocalState(state) {
    try {
      localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(state.expenses));
      saveDeletedIds(state.deletedIds);

      const s = state.settings || {};
      if (s.ownerNameUpdatedAt > 0) {
        localStorage.setItem(STORAGE_KEYS.ownerName, s.ownerName || "");
      }
      if (Array.isArray(s.categories) && s.categories.length > 0) {
        localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(s.categories));
      }
      if (Array.isArray(s.paymentMethods) && s.paymentMethods.length > 0) {
        localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(s.paymentMethods));
      }
      if (s.budgetMode === "budget" || s.budgetMode === "income") {
        localStorage.setItem(STORAGE_KEYS.budgetMode, s.budgetMode);
      }
      if (s.monthlyBudgets && typeof s.monthlyBudgets === "object") {
        localStorage.setItem(STORAGE_KEYS.monthlyBudgets, JSON.stringify(s.monthlyBudgets));
      }

      saveSettingsMeta({
        ownerNameUpdatedAt: Number(s.ownerNameUpdatedAt) || 0,
        categoriesUpdatedAt: Number(s.categoriesUpdatedAt) || 0,
        paymentMethodsUpdatedAt: Number(s.paymentMethodsUpdatedAt) || 0,
        budgetModeUpdatedAt: Number(s.budgetModeUpdatedAt) || 0,
        monthlyBudgetsUpdatedAt: Number(s.monthlyBudgetsUpdatedAt) || 0,
      });
    } catch {
      throw new Error("本機瀏覽器儲存空間不足，無法寫入同步資料。");
    }
  }

  // ===== 智慧合併與刪除紀錄（Tombstone） =====

  function normalizeRemotePayload(raw) {
    if (!raw || typeof raw !== "object") return null;

    const rawExpenses = Array.isArray(raw.expenses) ? raw.expenses : [];
    const expenses = rawExpenses
      .filter(
        (item) =>
          item &&
          typeof item === "object" &&
          typeof item.id === "string" &&
          item.id &&
          typeof item.title === "string" &&
          typeof item.date === "string"
      )
      .map((item) => ({
        id: item.id,
        title: item.title.trim(),
        amount: Math.round(Number(item.amount || 0) * 100) / 100,
        date: item.date.trim(),
        category: typeof item.category === "string" && item.category.trim() ? item.category.trim() : "其他",
        payment: typeof item.payment === "string" && item.payment.trim() ? item.payment.trim() : "現金",
        note: typeof item.note === "string" ? item.note : "",
        photo: typeof item.photo === "string" ? item.photo : "",
        createdAt: Number(item.createdAt) || 0,
        updatedAt: Number(item.updatedAt || item.createdAt || 0),
      }));

    const deletedIds =
      raw.deletedIds && typeof raw.deletedIds === "object" && !Array.isArray(raw.deletedIds)
        ? pruneDeletedIds(raw.deletedIds)
        : {};

    const s = raw.settings && typeof raw.settings === "object" ? raw.settings : {};

    return {
      version: 2,
      expenses,
      deletedIds,
      settings: {
        ownerName: typeof s.ownerName === "string" ? s.ownerName.trim() : "",
        ownerNameUpdatedAt: Number(s.ownerNameUpdatedAt) || 0,
        categories: Array.isArray(s.categories) && s.categories.length > 0 ? s.categories : null,
        categoriesUpdatedAt: Number(s.categoriesUpdatedAt) || 0,
        paymentMethods: Array.isArray(s.paymentMethods) && s.paymentMethods.length > 0 ? s.paymentMethods : null,
        paymentMethodsUpdatedAt: Number(s.paymentMethodsUpdatedAt) || 0,
        budgetMode: s.budgetMode === "income" ? "income" : "budget",
        budgetModeUpdatedAt: Number(s.budgetModeUpdatedAt) || 0,
        monthlyBudgets:
          s.monthlyBudgets && typeof s.monthlyBudgets === "object" && !Array.isArray(s.monthlyBudgets)
            ? s.monthlyBudgets
            : {},
        monthlyBudgetsUpdatedAt: Number(s.monthlyBudgetsUpdatedAt) || 0,
      },
    };
  }

  function mergeStates(local, remote) {
    if (!remote) {
      return local;
    }

    // 1. 合併刪除紀錄（保留較晚的刪除時間）
    const deletedIds = { ...local.deletedIds };
    Object.entries(remote.deletedIds || {}).forEach(([id, ts]) => {
      const num = Number(ts);
      if (!deletedIds[id] || num > deletedIds[id]) {
        deletedIds[id] = num;
      }
    });

    // 2. 逐筆合併支出紀錄
    const expenseMap = new Map();
    const ingest = (item, isLocal) => {
      if (!item || !item.id) return;
      const ts = Number(item.updatedAt || item.createdAt || 0);
      const delTs = deletedIds[item.id];
      if (delTs && delTs >= ts) {
        return; // 已被較新的刪除操作移除
      }
      const existing = expenseMap.get(item.id);
      if (!existing) {
        expenseMap.set(item.id, { ...item, updatedAt: ts });
      } else {
        const existingTs = Number(existing.updatedAt || existing.createdAt || 0);
        if (ts > existingTs || (ts === existingTs && isLocal)) {
          expenseMap.set(item.id, { ...item, updatedAt: ts });
        }
      }
    };

    remote.expenses.forEach((item) => ingest(item, false));
    local.expenses.forEach((item) => ingest(item, true));

    const expenses = [...expenseMap.values()].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

    // 3. 合併個人設定（依最後更新時間取最新）
    const ls = local.settings;
    const rs = remote.settings;

    const pickByTime = (lVal, lTs, rVal, rTs) => {
      if (rTs > lTs) return { val: rVal, ts: rTs };
      if (lTs > rTs) return { val: lVal, ts: lTs };
      return lVal !== null && lVal !== "" ? { val: lVal, ts: lTs } : { val: rVal, ts: rTs };
    };

    const ownerPick = pickByTime(ls.ownerName, ls.ownerNameUpdatedAt, rs.ownerName, rs.ownerNameUpdatedAt);
    const catPick = pickByTime(ls.categories, ls.categoriesUpdatedAt, rs.categories, rs.categoriesUpdatedAt);
    const payPick = pickByTime(ls.paymentMethods, ls.paymentMethodsUpdatedAt, rs.paymentMethods, rs.paymentMethodsUpdatedAt);
    const modePick = pickByTime(ls.budgetMode, ls.budgetModeUpdatedAt, rs.budgetMode, rs.budgetModeUpdatedAt);

    let mergedBudgets;
    let mergedBudgetsTs;
    if (rs.monthlyBudgetsUpdatedAt > ls.monthlyBudgetsUpdatedAt) {
      mergedBudgets = { ...ls.monthlyBudgets, ...rs.monthlyBudgets };
      mergedBudgetsTs = rs.monthlyBudgetsUpdatedAt;
    } else {
      mergedBudgets = { ...rs.monthlyBudgets, ...ls.monthlyBudgets };
      mergedBudgetsTs = ls.monthlyBudgetsUpdatedAt;
    }

    return {
      version: 2,
      expenses,
      deletedIds: pruneDeletedIds(deletedIds),
      settings: {
        ownerName: ownerPick.val || "",
        ownerNameUpdatedAt: ownerPick.ts,
        categories: catPick.val,
        categoriesUpdatedAt: catPick.ts,
        paymentMethods: payPick.val,
        paymentMethodsUpdatedAt: payPick.ts,
        budgetMode: modePick.val === "income" ? "income" : "budget",
        budgetModeUpdatedAt: modePick.ts,
        monthlyBudgets: mergedBudgets,
        monthlyBudgetsUpdatedAt: mergedBudgetsTs,
      },
    };
  }

  function stableStateSignature(state) {
    if (!state) return "";
    return JSON.stringify({
      version: state.version,
      expenses: state.expenses,
      deletedIds: state.deletedIds,
      settings: state.settings,
    });
  }

  // ===== GitHub Gist API =====

  function buildHeaders(token, hasBody = false) {
    const headers = {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    };
    if (hasBody) {
      headers["Content-Type"] = "application/json";
    }
    return headers;
  }

  async function githubFetch(url, token, options = {}) {
    let response;
    try {
      response = await fetch(url, {
        ...options,
        headers: buildHeaders(token, Boolean(options.body)),
      });
    } catch {
      throw new Error("無法連線至 GitHub，請檢查網路連線後重試。");
    }

    if (response.status === 401) {
      throw new Error("GitHub Token 無效或已過期，請重新產生並貼上新的 Token。");
    }
    if (response.status === 403) {
      throw new Error("GitHub 拒絕存取，請確認 Token 已勾選「gist」權限，或稍後再試。");
    }
    if (response.status === 404) {
      const err = new Error("找不到對應的雲端同步檔案（Gist）。");
      err.status = 404;
      throw err;
    }
    if (!response.ok) {
      throw new Error(`GitHub 同步失敗（錯誤碼 ${response.status}）。`);
    }

    return response;
  }

  async function verifyToken(token) {
    const res = await githubFetch("https://api.github.com/user", token);
    const scopesHeader = res.headers.get("X-OAuth-Scopes");
    if (scopesHeader !== null) {
      const scopes = scopesHeader
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (scopes.length > 0 && !scopes.includes("gist")) {
        throw new Error("這把 Token 沒有勾選「gist」權限，請重新建立並勾選 gist。");
      }
    }
    const user = await res.json();
    return { username: user && user.login ? String(user.login) : "" };
  }

  async function findSyncGist(token) {
    for (let page = 1; page <= 5; page += 1) {
      const res = await githubFetch(
        `https://api.github.com/gists?per_page=100&page=${page}`,
        token
      );
      const list = await res.json();
      if (!Array.isArray(list) || list.length === 0) break;

      const found = list.find(
        (gist) => gist && gist.files && Object.prototype.hasOwnProperty.call(gist.files, SYNC_FILENAME)
      );
      if (found) return found;
      if (list.length < 100) break;
    }
    return null;
  }

  async function fetchGistState(token, gistId) {
    const res = await githubFetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, token);
    const gist = await res.json();
    const file = gist && gist.files && gist.files[SYNC_FILENAME];
    if (!file) return null;

    let contentText = file.content || "";
    if (file.truncated && file.raw_url) {
      const rawRes = await fetch(file.raw_url);
      if (!rawRes.ok) {
        throw new Error("讀取雲端大檔失敗，請稍後再試。");
      }
      contentText = await rawRes.text();
    }

    if (!contentText.trim()) return null;
    try {
      const parsed = JSON.parse(contentText);
      return normalizeRemotePayload(parsed);
    } catch {
      return null;
    }
  }

  async function createSyncGist(token, state) {
    const res = await githubFetch("https://api.github.com/gists", token, {
      method: "POST",
      body: JSON.stringify({
        description: GIST_DESCRIPTION,
        public: false,
        files: {
          [SYNC_FILENAME]: {
            content: JSON.stringify(state),
          },
        },
      }),
    });
    const created = await res.json();
    if (!created || !created.id) {
      throw new Error("建立雲端私人 Gist 失敗。");
    }
    return created.id;
  }

  async function updateSyncGist(token, gistId, state) {
    await githubFetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, token, {
      method: "PATCH",
      body: JSON.stringify({
        files: {
          [SYNC_FILENAME]: {
            content: JSON.stringify(state),
          },
        },
      }),
    });
  }

  // ===== 核心同步流程（防併發 + 防漏傳） =====

  let isSyncing = false;
  let pendingResync = false;
  let debounceTimer = null;
  const listeners = new Set();

  function notify(event) {
    listeners.forEach((fn) => {
      try {
        fn(event);
      } catch {
        // 忽略監聽器錯誤
      }
    });
  }

  function onStatusChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  async function connectWithToken(rawToken) {
    const token = String(rawToken || "").trim();
    if (!token) {
      throw new Error("請輸入 GitHub Personal Access Token。");
    }

    notify({ status: "syncing", message: "正在驗證 GitHub Token..." });

    try {
      const { username } = await verifyToken(token);
      const existingConfig = loadConfig();
      const config = {
        token,
        gistId: existingConfig.token === token ? existingConfig.gistId : "",
        username,
        lastSyncedAt: existingConfig.lastSyncedAt || 0,
      };
      saveConfig(config);

      return await syncNow({ forcePush: false });
    } catch (err) {
      notify({ status: "error", message: err.message || "連線失敗" });
      throw err;
    }
  }

  async function syncNow(options = {}) {
    const config = loadConfig();
    if (!config.token) {
      notify({ status: "disconnected", message: "尚未設定雲端同步" });
      return { synced: false, changedLocal: false };
    }

    if (isSyncing) {
      pendingResync = true;
      return { synced: false, queued: true };
    }

    isSyncing = true;
    notify({ status: "syncing", message: "同步中..." });

    try {
      const localState = readLocalState();
      let gistId = config.gistId;
      let remoteState = null;

      // 若已有 gistId，先直接讀取；若 404 則清除 gistId 重新搜尋
      if (gistId) {
        try {
          remoteState = await fetchGistState(config.token, gistId);
        } catch (err) {
          if (err && err.status === 404) {
            gistId = "";
          } else {
            throw err;
          }
        }
      }

      // 沒有 gistId 時，自動搜尋同名私人 Gist
      if (!gistId) {
        const foundGist = await findSyncGist(config.token);
        if (foundGist && foundGist.id) {
          gistId = foundGist.id;
          remoteState = await fetchGistState(config.token, gistId);
        }
      }

      const mergedState = mergeStates(localState, remoteState);
      const localChanged = stableStateSignature(localState) !== stableStateSignature(mergedState);
      const remoteChanged = !remoteState || stableStateSignature(remoteState) !== stableStateSignature(mergedState);

      if (localChanged) {
        writeLocalState(mergedState);
      }

      if (!gistId) {
        gistId = await createSyncGist(config.token, mergedState);
      } else if (remoteChanged || options.forcePush) {
        await updateSyncGist(config.token, gistId, mergedState);
      }

      const updatedConfig = {
        ...config,
        gistId,
        lastSyncedAt: Date.now(),
      };
      saveConfig(updatedConfig);

      notify({
        status: "synced",
        message: "已同步",
        config: updatedConfig,
        changedLocal: localChanged,
      });

      return { synced: true, changedLocal: localChanged, config: updatedConfig };
    } catch (err) {
      notify({ status: "error", message: err.message || "同步失敗" });
      throw err;
    } finally {
      isSyncing = false;
      if (pendingResync) {
        pendingResync = false;
        setTimeout(() => {
          syncNow().catch(() => {});
        }, 300);
      }
    }
  }

  function scheduleSync(delayMs = 1500) {
    const config = loadConfig();
    if (!config.token) return;
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      syncNow().catch(() => {});
    }, delayMs);
  }

  function disconnect() {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    clearConfig();
    notify({ status: "disconnected", message: "已中斷雲端連線" });
  }

  function isConfigured() {
    return Boolean(loadConfig().token);
  }

  function formatLastSynced(ts) {
    if (!ts) return "尚未同步";
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${y}-${m}-${day} ${hh}:${mm}:${ss}`;
  }

  // 網路恢復時自動補同步
  window.addEventListener("online", () => {
    if (isConfigured()) {
      scheduleSync(800);
    }
  });

  window.ExpenseSync = {
    SYNC_FILENAME,
    loadConfig,
    isConfigured,
    connectWithToken,
    syncNow,
    scheduleSync,
    disconnect,
    recordDeletion,
    touchSetting,
    onStatusChange,
    formatLastSynced,
  };
})();
