/* Progressive enhancement: all content is readable without JavaScript. */
(() => {
  const homeRoutes = { en: '/', fo: '/fo/', da: '/da/' };
  let savedLanguage;
  try { savedLanguage = localStorage.getItem('usable-lang'); } catch { /* URL-based language still works. */ }
  if (window.location.pathname === '/' && window.location.hash !== '#guide' && ['fo', 'da'].includes(savedLanguage)) {
    document.documentElement.dataset.localeRedirecting = 'true';
    const hash = window.location.hash === '#tidindabraev' && savedLanguage !== 'fo' ? '#contact' : window.location.hash;
    window.location.replace(homeRoutes[savedLanguage] + window.location.search + hash);
    return;
  }
  try { localStorage.setItem('usable-lang', document.documentElement.lang); } catch { /* Storage is optional. */ }
  document.documentElement.classList.remove("no-js");
  const menu = document.querySelector("[data-menu-toggle]");
  const navigation = document.querySelector("[data-navigation]");
  const closeMenu = () => {
    menu.setAttribute("aria-expanded", "false");
    menu.textContent = menu.dataset.labelOpen;
    navigation.dataset.open = "false";
  };

  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? menu.dataset.labelClose : menu.dataset.labelOpen;
    navigation.dataset.open = String(open);
  });
  navigation.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menu.focus();
    }
  });
  window.matchMedia("(min-width: 1151px)").addEventListener("change", closeMenu);

  const steps = [...document.querySelectorAll("[data-step]")];
  const panels = [...document.querySelectorAll("[data-example]")];
  const selectStep = index => {
    steps.forEach((step, i) => step.setAttribute("aria-pressed", String(i === index)));
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
  };
  steps.forEach((step, index) => {
    step.addEventListener("click", () => selectStep(index));
    step.addEventListener("keydown", event => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? steps.length - 1
        : (index + (event.key === "ArrowDown" ? 1 : -1) + steps.length) % steps.length;
      steps[next].focus();
      selectStep(next);
    });
  });
  selectStep(0);

  /* Keep the explicit URL, language preference, campaign query and section aligned. */
  document.querySelectorAll("[data-language-link]").forEach(link => {
    link.addEventListener("click", () => {
      try { localStorage.setItem('usable-lang', link.lang); } catch { /* Native href remains usable. */ }
      link.search = window.location.search;
      const hash = window.location.hash;
      if (hash === "#tidindabraev" && link.dataset.newsletterEnabled !== "true") {
        link.hash = "#contact";
      } else if (hash) {
        link.hash = hash;
      }
    });
  });

  const guide = document.querySelector("[data-brand-guide]");
  if (guide) {
    const details = guide.querySelector("[data-brand-guide-details]");
    const openGuide = () => { details.open = true; };
    if (window.location.hash === "#brand-guide") openGuide();
    window.addEventListener("hashchange", () => {
      if (window.location.hash === "#brand-guide") openGuide();
    });
    document.querySelectorAll('a[href="#brand-guide"]').forEach(link => link.addEventListener("click", openGuide));
    guide.querySelectorAll("[data-copy-hex]").forEach(button => {
      button.addEventListener("click", async () => {
        const status = guide.querySelector("[data-copy-status]");
        try {
          if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
          await navigator.clipboard.writeText(button.dataset.copyHex);
          status.textContent = `${guide.dataset.copySuccess}: ${button.dataset.copyHex}`;
        } catch {
          const range = document.createRange();
          range.selectNodeContents(button.querySelector("code"));
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          status.textContent = guide.dataset.copyFailure;
        }
      });
    });
  }
})();
