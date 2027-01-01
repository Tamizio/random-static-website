/* Google Analytics 4, loaded only after the visitor accepts. Nothing is requested from Google before that.
   Paste the measurement ID (G-XXXXXXXXXX) below. While it is empty there is no banner and no analytics. */
(function () {
  "use strict";
  const GA_ID = "";

  const KEY = "tamizio-analytics";
  const ASK_AGAIN = 365 * 864e5;      // ask again after 12 months
  const COOKIE_LIFE = 180 * 86400;    // _ga cookies: 6 months, in seconds
  if (!/^G-[A-Z0-9]+$/.test(GA_ID)) return;

  const T = document.documentElement.lang === "es"
    ? { label: "Cookies de analítica", text: "¿Podemos usar cookies de Google Analytics para contar las visitas a esta web?", more: "Más información", yes: "Aceptar", no: "Rechazar" }
    : { label: "Analytics cookies", text: "Can we use Google Analytics cookies to count visits to this site?", more: "More details", yes: "Accept", no: "Reject" };

  let memory = null;
  function read() {
    try {
      const c = JSON.parse(localStorage.getItem(KEY));
      return c && Date.now() - c.at < ASK_AGAIN ? c.ok : null;
    } catch (e) { return memory; }
  }
  function save(ok) {
    memory = ok;
    try { localStorage.setItem(KEY, JSON.stringify({ ok: ok, at: Date.now() })); } catch (e) {}
  }

  let loaded = false;
  function load() {
    window["ga-disable-" + GA_ID] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    gtag("js", new Date());
    gtag("config", GA_ID, { cookie_expires: COOKIE_LIFE, allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
  }

  function unload() {
    window["ga-disable-" + GA_ID] = true;
    const names = document.cookie.split("; ").map(c => c.split("=")[0]).filter(n => /^_ga(_|$)/.test(n));
    names.forEach(n => ["", "; domain=" + location.hostname, "; domain=." + location.hostname].forEach(d => {
      document.cookie = n + "=; max-age=0; path=/" + d;
    }));
  }

  let box = null;
  function close() { if (box) { box.remove(); box = null; } }
  function choose(ok) { save(ok); close(); if (ok) load(); else unload(); }
  function ask(focus) {
    if (!box) {
      box = document.createElement("section");
      box.className = "consent";
      box.setAttribute("aria-label", T.label);
      box.innerHTML = '<p>' + T.text + ' <a class="link" href="privacy.html#cookies">' + T.more + '</a></p>' +
        '<div class="consent__btns"><button class="btn btn--sm" type="button" data-no>' + T.no + '</button>' +
        '<button class="btn btn--sm" type="button" data-yes>' + T.yes + '</button></div>';
      box.querySelector("[data-no]").addEventListener("click", () => choose(false));
      box.querySelector("[data-yes]").addEventListener("click", () => choose(true));
      document.body.appendChild(box);
    }
    if (focus) box.querySelector("button").focus();
  }

  document.querySelectorAll("[data-cookies]").forEach(b => {
    b.hidden = false;
    b.addEventListener("click", () => ask(true));
  });

  const choice = read();
  if (choice === true) load();
  else if (choice === null) ask(false);
})();
