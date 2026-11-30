const translations = {
  he: {
    appTitle: "ListOf",
    uploadTitle: "העלאת קובץ",
    uploadHint: "בחר/י קובץ Excel או CSV",
    configTitle: "הגדרת עמודות",
    cardDesignTitle: "עיצוב כרטיס",
    primaryColor: "צבע ראשי",
    accentColor: "צבע משני",
    iconLabel: "אייקון",
    reviewsToggle: "כולל ביקורות/דירוג",
    reviewFieldLabel: "עמודת הדירוג",
    ctaLabelLabel: "טקסט לכפתור (מוצג רק אם יש עמודת קישור)",
    ctaLabelPlaceholder: "לדוגמה: כתיבת ביקורת",
    pageTitleLabel: "כותרת הרשימה",
    pageTitlePlaceholder: "לדוגמה: ד״ר כהן - ביקורות",
    buildBtn: "בנה תצוגה",
    exportBtn: "ייצוא דף",
    exportError: "הייצוא נכשל, נסה/י שוב",
    roleTitle: "כותרת",
    roleSubtitle: "כותרת משנה",
    roleBadge: "תג ליד הכותרת",
    roleLocation: "מיקום (עם סימון)",
    roleAddress: "כתובת",
    rolePhone: "טלפון",
    roleLink: "קישור לכפתור",
    roleFilter: "מסנן",
    roleDisplay: "הצגה בלבד",
    roleReview: "דירוג/ביקורת",
    roleIgnore: "התעלמות",
    filterDropdown: "רשימה נפתחת",
    filterRadio: "כפתורי בחירה",
    filterAutocomplete: "השלמה אוטומטית",
    allOption: "הכל",
    noResults: "לא נמצאו תוצאות",
    reviewCaption: "דירוג ממוצע",
    shareAction: "שיתוף",
    shareCopied: "הועתק!",
    favoriteAction: "הוספה למועדפים",
    likeAction: "לייק",
    dislikeAction: "דיסלייק",
  },
  en: {
    appTitle: "ListOf",
    uploadTitle: "Upload file",
    uploadHint: "Choose an Excel or CSV file",
    configTitle: "Configure columns",
    cardDesignTitle: "Card design",
    primaryColor: "Primary color",
    accentColor: "Accent color",
    iconLabel: "Icon",
    reviewsToggle: "Include reviews/rating",
    reviewFieldLabel: "Rating column",
    ctaLabelLabel: "Button text (only shown if a link column is set)",
    ctaLabelPlaceholder: "e.g. Write a review",
    pageTitleLabel: "Page title",
    pageTitlePlaceholder: "e.g. Dr. Cohen - Reviews",
    buildBtn: "Build view",
    exportBtn: "Export page",
    exportError: "Export failed, please try again",
    roleTitle: "Title",
    roleSubtitle: "Subtitle",
    roleBadge: "Badge near title",
    roleLocation: "Location (pin)",
    roleAddress: "Address",
    rolePhone: "Phone",
    roleLink: "Button link",
    roleFilter: "Filter",
    roleDisplay: "Display only",
    roleReview: "Rating/review",
    roleIgnore: "Ignore",
    filterDropdown: "Dropdown",
    filterRadio: "Radio buttons",
    filterAutocomplete: "Autocomplete",
    allOption: "All",
    noResults: "No results found",
    reviewCaption: "Average rating",
    shareAction: "Share",
    shareCopied: "Copied!",
    favoriteAction: "Add to favorites",
    likeAction: "Like",
    dislikeAction: "Dislike",
  },
};

let currentLang = "he";

export function setLang(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.getAttribute("data-i18n-placeholder"));
  });
}

export function t(key) {
  return translations[currentLang][key] ?? key;
}

export function getLang() {
  return currentLang;
}
