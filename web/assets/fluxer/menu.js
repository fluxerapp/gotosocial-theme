const menu = document.getElementById("header-menu");

menu.addEventListener("focusout", (event) => {
  const next = event.relatedTarget;
  if (next && !menu.contains(next) && !next.matches(".follow-toggle")) {
    menu.hidePopover();
  }
});

const themeKey = "fluxer-theme";

const readTheme = () => {
  try {
    const theme = localStorage.getItem(themeKey);
    return theme === "light" || theme === "dark" ? theme : "auto";
  } catch {
    return "auto";
  }
};

const showTheme = (theme) => {
  if (theme === "auto") {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = theme;
  }
  for (const button of document.querySelectorAll("[data-theme-value]")) {
    const on = button.dataset.themeValue === theme;
    if (button.getAttribute("role") === "menuitemradio") {
      button.setAttribute("aria-checked", String(on));
      button.tabIndex = on ? 0 : -1;
    } else {
      button.setAttribute("aria-pressed", String(on));
    }
  }
};

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-theme-value]");
  if (!button) return;
  const theme = button.dataset.themeValue;
  showTheme(theme);
  button.closest(".theme-menu")?.hidePopover();
  try {
    if (theme === "auto") {
      localStorage.removeItem(themeKey);
    } else {
      localStorage.setItem(themeKey, theme);
    }
  } catch {}
});

showTheme(readTheme());

const themeMenu = document.getElementById("theme-menu");
const themeToggle = document.querySelector(".theme-toggle");
const themeItems = [...themeMenu.querySelectorAll('[role="menuitemradio"]')];

themeMenu.addEventListener("toggle", (event) => {
  const open = event.newState === "open";
  themeToggle.setAttribute("aria-expanded", String(open));
  if (open) {
    (themeItems.find((item) => item.tabIndex === 0) || themeItems[0]).focus();
  }
});

themeMenu.addEventListener("keydown", (event) => {
  const index = themeItems.indexOf(document.activeElement);
  let next = -1;
  if (event.key === "ArrowDown") next = (index + 1) % themeItems.length;
  if (event.key === "ArrowUp") next = (index - 1 + themeItems.length) % themeItems.length;
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = themeItems.length - 1;
  if (event.key === "Tab") themeMenu.hidePopover();
  if (next < 0) return;
  event.preventDefault();
  for (const item of themeItems) item.tabIndex = -1;
  themeItems[next].tabIndex = 0;
  themeItems[next].focus();
});

themeMenu.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !themeMenu.contains(event.relatedTarget) && event.relatedTarget !== themeToggle) {
    themeMenu.hidePopover();
  }
});

for (const button of document.querySelectorAll('[data-flx="copy"]')) {
  const status = button.parentElement.querySelector('[role="status"]');
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = "Copied";
      if (status) status.textContent = "Handle copied";
    } catch {
      getSelection().selectAllChildren(button.previousElementSibling);
    }
    setTimeout(() => {
      button.textContent = "Copy";
      if (status) status.textContent = "";
    }, 2000);
  });
}
