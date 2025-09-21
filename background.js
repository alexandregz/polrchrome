
// Service worker (MV3) for polrchrome

// === Debug flag (from options) ===
let DEBUG = false;
function setDebugFromStorage() {
  try {
    chrome.storage.sync.get({ polrdebug: false }, ({ polrdebug }) => {
      DEBUG = !!polrdebug;
    });
  } catch (_) {}
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.polrdebug) {
    DEBUG = !!changes.polrdebug.newValue;
  }
});
setDebugFromStorage();

function log(...args){ if (DEBUG) try{ log("[polrchrome]", ...args); }catch(_){} }


// Create context menus reliably
function registerMenus() {
  log("registerMenus");
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: "shortenpriv", title: "Generate private short URL", contexts: ["link"] });
    chrome.contextMenus.create({ id: "shortenpub", title: "Generate public short URL", contexts: ["link"] });
    chrome.contextMenus.create({ id: "customEndingPriv", title: "Generate private short URL with custom ending", contexts: ["link"] });
    chrome.contextMenus.create({ id: "customEndingPub", title: "Generate public short URL with custom ending", contexts: ["link"] });
  });
}
chrome.runtime.onInstalled.addListener(registerMenus);
chrome.runtime.onStartup.addListener(registerMenus);
registerMenus();

// Send short URL feedback to a specific tab if known, else try best-effort
async function deliverShortURL(shortURL, tabId) {
  log("deliverShortURL", shortURL, tabId);
  if (tabId) {
    try {
      await chrome.tabs.sendMessage(tabId, { shortURL });
      return;
    } catch (e) {
      log("tabs.sendMessage failed; falling back to notification", e);
    }
  }
  // Fallback notification so the user sees something
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon-32.png",
    title: "Polr",
    message: shortURL
  });
}

// Core: call Polr API
function shortenURL({ isPublic, urlToShorten, custom_ending, tabId }) {
  log("shortenURL", { isPublic, urlToShorten, custom_ending, tabId });
  function setCurrentSettings(result) {
    const polrurl = (result.polrurl || "").replace(/\/+$/, "");
    const apikey = result.polrapikey || "";
    if (!polrurl || !apikey) {
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon-32.png",
        title: "Polr",
        message: "Polr URL or API key missing in options."
      });
      log("missing polrurl/apikey");
      return;
    }

    const params = new URLSearchParams();
    params.set("action", "shorten");
    params.set("key", apikey);
    params.set("url", urlToShorten);
    params.set("response_type", "json");
    if (custom_ending) params.set("custom_ending", custom_ending);
    params.set("is_secret", (!isPublic).toString());

    const apiUrl = polrurl + "/api?" + params.toString();
    log("fetch", apiUrl);

    fetch(apiUrl)
      .then(async (resp) => {
        const text = await resp.text();
        log("response", resp.status, text);
        let json = null; try { json = JSON.parse(text); } catch {}
        if (!resp.ok) throw new Error("HTTP " + resp.status + " " + text);
        const shortURL = (json && (json.shortlink || json.result || json.short_url)) ?
                         (json.shortlink || json.result || json.short_url) : text.trim();
        deliverShortURL(shortURL, tabId);
      })
      .catch((err) => {
        console.error("[polrchrome] fetch error", err);
        chrome.notifications.create({
          type: "basic",
          iconUrl: "icons/icon-32.png",
          title: "Polr",
          message: "Error creating short URL: " + err.message
        });
      });
  }
  chrome.storage.sync.get(["polrurl","polrapikey"], setCurrentSettings);
}

// Context menu flow (right-click on link)
async function promptInPage(tabId, message) {
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId },
    func: (msg) => prompt(msg),
    args: [message]
  });
  return result;
}
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  log("contextMenus.onClicked", info);
  if (!info.linkUrl) return;
  switch (info.menuItemId) {
    case "shortenpriv":
      shortenURL({ isPublic: false, urlToShorten: info.linkUrl, tabId: tab?.id });
      break;
    case "shortenpub":
      shortenURL({ isPublic: true, urlToShorten: info.linkUrl, tabId: tab?.id });
      break;
    case "customEndingPriv": {
      const ending = tab?.id ? await promptInPage(tab.id, "Custom ending for private link (optional):") : null;
      shortenURL({ isPublic: false, urlToShorten: info.linkUrl, custom_ending: ending || undefined, tabId: tab?.id });
      break;
    }
    case "customEndingPub": {
      const ending = tab?.id ? await promptInPage(tab.id, "Custom ending for public link (optional):") : null;
      shortenURL({ isPublic: true, urlToShorten: info.linkUrl, custom_ending: ending || undefined, tabId: tab?.id });
      break;
    }
  }
});

// POPUP flow (message from popup)
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === "shorten-from-popup") {
    log("onMessage shorten-from-popup", msg);
    shortenURL({ isPublic: msg.isPublic, urlToShorten: msg.url, custom_ending: msg.custom_ending, tabId: msg.tabId });
    sendResponse({ ok: true });
    return true;
  }
});
