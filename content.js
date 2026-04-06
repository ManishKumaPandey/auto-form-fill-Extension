chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

  if (sender.id !== chrome.runtime.id) return;
  if (message.action !== 'fillForm') return;

  try {
    fillForm(message.data);
    sendResponse({ success: true });
  } catch (err) {
    console.error(err);
    sendResponse({ success: false });
  }

  return true;
});


function getCurrentSite() {
  const host = window.location.hostname;

  if (host.includes("httpbin")) return "httpbin";
  if (host.includes("github")) return "github";

  return "default";
}


function fillForm(data) {

  const site = getCurrentSite();
  const siteSelectors = Selectors[site] || {};
  const fallback = Selectors.default;

  for (const [field, value] of Object.entries(data)) {

    if (!value) continue;

    // 1. Exact selector
    if (siteSelectors[field]) {
      const el = document.querySelector(siteSelectors[field]);

      if (el) {
        fillElement(el, value);
        continue;
      }
    }

    // 2. Fallback
    const selectors = fallback[field] || [];

    for (let sel of selectors) {
      const elements = document.querySelectorAll(sel);

      for (let el of elements) {
        if (el.offsetParent === null) continue;

        fillElement(el, value);
        break;
      }
    }

    // 3. Smart detect (Phase 7)
    const smart = smartFind(field);
    if (smart) {
      fillElement(smart, value);
    }
  }

  // Phase 6 automation
  setTimeout(() => autoSubmit(), 800);
}


function fillElement(el, value) {
  el.focus();
  el.value = value;

  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}