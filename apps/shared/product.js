const page = document.querySelector(".product-page");
const languageButton = page.querySelector(".product-language");
const themeButton = page.querySelector(".product-theme");
const menuButton = page.querySelector(".product-menu");
const navigation = document.getElementById(menuButton.getAttribute("aria-controls"));

const languageKey = "az-language";
const themeKey = "az-product-theme";
const systemDark = matchMedia("(prefers-color-scheme: dark)");

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The current document can still reflect the choice without storage.
  }
}

function setLanguage(language) {
  const english = language === "en";
  document.documentElement.lang = english ? "en" : "pt-BR";
  languageButton.textContent = english ? "PT" : "EN";
  languageButton.setAttribute("aria-label", english ? "Mudar para português" : "Switch to English");

  for (const [dataAttribute, attribute] of [["label", "aria-label"], ["alt", "alt"]]) {
    for (const element of page.querySelectorAll(`[data-${dataAttribute}-${language}]`)) {
      element.setAttribute(attribute, element.getAttribute(`data-${dataAttribute}-${language}`));
    }
  }
}

const themedImages = Array.from(page.querySelectorAll("img[data-image-dark]"), (image) => ({
  image,
  light: image.getAttribute("src"),
  link: image.closest("a[href$='.webp']")
}));

function setTheme(dark) {
  page.dataset.mode = dark ? "dark" : "light";
  themeButton.setAttribute("aria-pressed", String(dark));
  for (const { image, light, link } of themedImages) {
    const source = dark ? image.dataset.imageDark : light;
    if (image.getAttribute("src") !== source) image.setAttribute("src", source);
    if (link) link.setAttribute("href", source);
  }
}

function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("is-open", open);
}

setLanguage(readPreference(languageKey) === "en" ? "en" : "pt");

const savedTheme = readPreference(themeKey);
let followSystem = savedTheme !== "light" && savedTheme !== "dark";
setTheme(followSystem ? systemDark.matches : savedTheme === "dark");

languageButton.addEventListener("click", () => {
  const language = document.documentElement.lang === "en" ? "pt" : "en";
  setLanguage(language);
  savePreference(languageKey, language);
});

themeButton.addEventListener("click", () => {
  followSystem = false;
  const dark = page.dataset.mode !== "dark";
  setTheme(dark);
  savePreference(themeKey, page.dataset.mode);
});

systemDark.addEventListener("change", (event) => {
  if (followSystem) setTheme(event.matches);
});

menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  setMenu(open);
  if (open) navigation.querySelector("a").focus();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    setMenu(false);
    if (menuButton.getClientRects().length) menuButton.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!menuButton.contains(event.target) && !navigation.contains(event.target)) setMenu(false);
});

page.querySelector(".product-year").textContent = new Date().getFullYear();
page.dataset.interactive = "";
for (const button of [menuButton, languageButton, themeButton]) button.hidden = false;
