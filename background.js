
let portFromCS = null;

chrome.runtime.onConnect.addListener((p) => { portFromCS = p; });

function notifyAndCopy(shortURL) {
  try {
    if (portFromCS) portFromCS.postMessage({ shortURL });
    else {
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon-32.png",
        title: "Polr",
        message: shortURL
      });
    }
  } catch (e) { console.error(e); }
}

function shortenURL(isPublic, urlToShorten, custom_ending) {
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

    fetch(apiUrl)
      .then(async (resp) => {
        const text = await resp.text();
        let json = null; try { json = JSON.parse(text); } catch {}
        if (!resp.ok) throw new Error("HTTP " + resp.status + " " + text);
        const shortURL = (json && (json.shortlink || json.result || json.short_url)) ?
                         (json.shortlink || json.result || json.short_url) : text.trim();
        notifyAndCopy(shortURL);
      })
      .catch((err) => {
        console.error(err);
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

async function promptInPage(tabId, message) {
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId },
    func: (msg) => prompt(msg),
    args: [message]
  });
  return result;
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: "shortenpriv", title: "Generate private short URL", contexts: ["link"] });
  chrome.contextMenus.create({ id: "shortenpub", title: "Generate public short URL", contexts: ["link"] });
  chrome.contextMenus.create({ id: "customEndingPriv", title: "Generate private short URL with custom ending", contexts: ["link"] });
  chrome.contextMenus.create({ id: "customEndingPub", title: "Generate public short URL with custom ending", contexts: ["link"] });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.linkUrl) return;
  switch (info.menuItemId) {
    case "shortenpriv":
      shortenURL(false, info.linkUrl);
      break;
    case "shortenpub":
      shortenURL(true, info.linkUrl);
      break;
    case "customEndingPriv": {
      const ending = tab?.id ? await promptInPage(tab.id, "Custom ending for private link (optional):") : null;
      shortenURL(false, info.linkUrl, ending || undefined);
      break;
    }
    case "customEndingPub": {
      const ending = tab?.id ? await promptInPage(tab.id, "Custom ending for public link (optional):") : null;
      shortenURL(true, info.linkUrl, ending || undefined);
      break;
    }
  }
});
