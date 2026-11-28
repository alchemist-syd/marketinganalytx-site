/* Marketing Analytx cookie consent.
   Include on every page, before </body>:  <script src="consent-banner.js" defer></script>

   Behaviour
   - The Google tag is hardcoded in the <head> of every page (Consent Mode v2), defaulting every
     advertising and analytics storage type to 'denied'. In that state it sets no cookies and sends
     no identifiers, but the tag is in the page source so Google's tag detection can see it.
   - Accepted → window.paxConsent === 'accepted' and a consent update grants ad_storage,
     ad_user_data, ad_personalization and analytics_storage.
   - Declined → window.paxConsent === 'declined'. Consent stays denied; no cookies are set.

   This file no longer loads gtag.js — it only sends the consent update. If the tag IDs change,
   update the <head> snippet on every page as well as GA_ID / ADS_ID below (kept for reference).
   - The choice is remembered for 12 months and can be changed any time via the footer
     "Cookie settings" link, which calls window.paxCookieSettings().

   Both Google tags below (GA_ID, ADS_ID) share a single gtag.js load and are configured
   independently. Consent Mode gates what they are allowed to store.

   The Privacy Policy link is not hardcoded: set it per page with a data attribute on the script tag,
   <script src="consent-banner.js" data-privacy-url="/privacy" defer></script>, or with
   window.PAX_PRIVACY_URL before this file loads. Defaults to /privacy.

   Scope note: this banner gates ANALYTICS AND ADVERTISING tags. The HubSpot contact form and its reCAPTCHA check are
   strictly necessary to operate the form, load regardless of the choice made here, and are disclosed
   as such in Sections 2, 5 and 8 of the Privacy Policy. Keep the two in step. */
(function () {
  var GA_ID = 'G-WSH68JQ808'; // Google Analytics 4 measurement ID (reference — set in the page <head>)
  var ADS_ID = 'AW-18449704191'; // Google Ads tag (reference — set in the page <head>)
  var KEY = 'pax-cookie-consent';
  var SELF = document.currentScript;
  var PRIVACY_URL = (SELF && SELF.getAttribute('data-privacy-url')) || window.PAX_PRIVACY_URL || '/privacy';
  var MAX_AGE_DAYS = 365;

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var v = JSON.parse(raw);
      if (!v || !v.choice || !v.at) return null;
      if ((Date.now() - v.at) / 86400000 > MAX_AGE_DAYS) return null;
      return v.choice;
    } catch (e) { return null; }
  }

  function write(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({ choice: choice, at: Date.now() })); } catch (e) {}
  }

  function grant(granted) {
    if (!window.gtag) return;
    var v = granted ? 'granted' : 'denied';
    window.gtag('consent', 'update', {
      ad_storage: v,
      ad_user_data: v,
      ad_personalization: v,
      analytics_storage: v
    });
    window.gtag('set', 'ads_data_redaction', !granted);
  }

  function apply(choice) {
    window.paxConsent = choice;
    grant(choice === 'accepted');
    document.dispatchEvent(new CustomEvent('pax:consent', { detail: choice }));
  }

  var el = null;

  function close() { if (el) { el.remove(); el = null; } }

  function choose(choice) { write(choice); apply(choice); close(); }

  function banner() {
    if (el) return;
    el = document.createElement('div');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Cookie choices');
    el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#7e2040;border-top:1px solid rgba(232,176,190,.34);font-family:Gotham,system-ui,sans-serif;color:#e8b0be;box-shadow:0 -14px 44px rgba(92,24,48,.5)';

    var inner = document.createElement('div');
    inner.style.cssText = 'max-width:1240px;margin:0 auto;padding:20px clamp(20px,5vw,72px);display:flex;align-items:center;gap:28px;flex-wrap:wrap';

    var copy = document.createElement('p');
    copy.style.cssText = 'margin:0;flex:1 1 340px;min-width:0;font-size:14.5px;font-weight:400;line-height:1.6;color:#e8b0be';
    copy.innerHTML = 'We use cookies that are needed to run this site and its contact form, and — only if you agree — analytics and advertising cookies that tell us which pages are useful and which ads brought you here. See our <a href="' + PRIVACY_URL.replace(/"/g, '&quot;') + '" style="color:#7cccd6">Privacy Policy</a>.';

    var actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;flex:none';

    function btn(label, kind) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      var base = 'font-family:inherit;font-weight:500;font-size:14px;line-height:1;padding:14px 24px;border-radius:8px;cursor:pointer;transition:background-color 120ms cubic-bezier(.2,0,.2,1),border-color 120ms cubic-bezier(.2,0,.2,1),color 120ms cubic-bezier(.2,0,.2,1)';
      if (kind === 'accept') b.style.cssText = base + ';background:#166872;color:#fff;border:1px solid #166872';
      else b.style.cssText = base + ';background:transparent;color:#fff;border:1px solid rgba(232,176,190,.4)';
      b.addEventListener('mouseenter', function () {
        if (kind === 'accept') { b.style.background = '#0f4d54'; b.style.borderColor = '#0f4d54'; }
        else { b.style.background = 'rgba(255,255,255,.1)'; b.style.borderColor = '#e8b0be'; }
      });
      b.addEventListener('mouseleave', function () {
        if (kind === 'accept') { b.style.background = '#166872'; b.style.borderColor = '#166872'; }
        else { b.style.background = 'transparent'; b.style.borderColor = 'rgba(232,176,190,.4)'; }
      });
      return b;
    }

    var decline = btn('Essential only', 'decline');
    decline.addEventListener('click', function () { choose('declined'); });
    var accept = btn('Accept analytics', 'accept');
    accept.addEventListener('click', function () { choose('accepted'); });

    actions.appendChild(decline);
    actions.appendChild(accept);
    inner.appendChild(copy);
    inner.appendChild(actions);
    el.appendChild(inner);
    document.body.appendChild(el);
  }

  window.paxCookieSettings = function () { banner(); };

  function init() {
    var stored = read();
    if (stored) apply(stored);
    else banner();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
