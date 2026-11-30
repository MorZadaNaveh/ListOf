import { state } from "./state.js";
import { t } from "./i18n.js";

const AVATAR_ICONS = {
  person: "👤",
  stethoscope: "🩺",
  briefcase: "💼",
  heart: "❤️",
  star: "⭐",
  home: "🏠",
};

const SVG = {
  share:
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>',
  heartOutline:
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
  heartFilled:
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-7.5-7-12a7 7 0 0 1 14 0c0 4.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  phone:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .3 2 .7 2.9a2 2 0 0 1-.4 2.1L8 10a16 16 0 0 0 6 6l1.3-1.4a2 2 0 0 1 2.1-.4c.9.4 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/></svg>',
  message:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  chevronUp:
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',
  chevronDown:
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
};

const FAVORITES_KEY = "listof_favorites";
const REACTIONS_KEY = "listof_reactions";

export function renderCards(container) {
  container.innerHTML = "";
  container.style.setProperty("--color-primary", state.design.primaryColor);
  container.style.setProperty("--color-accent", state.design.accentColor);

  const roles = groupByRole(state.columnConfigs);
  const filtered = state.rows.filter(matchesFilters);

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "no-results";
    empty.textContent = t("noResults");
    container.appendChild(empty);
    return;
  }

  filtered.forEach((row) => container.appendChild(buildCard(row, roles)));
}

function groupByRole(columnConfigs) {
  const byRole = (role) => columnConfigs.filter((c) => c.role === role);
  return {
    title: byRole("title")[0] ?? null,
    subtitle: byRole("subtitle")[0] ?? null,
    badges: byRole("badge"),
    locations: byRole("location"),
    addresses: byRole("address"),
    phones: byRole("phone"),
    link: byRole("link")[0] ?? null,
    chips: [...byRole("filter"), ...byRole("display")],
  };
}

function buildCard(row, roles) {
  const favorites = getFavorites();
  const key = roles.title ? String(row[roles.title.name] ?? "") : JSON.stringify(row);

  const card = document.createElement("article");
  card.className = "card";

  card.appendChild(buildHeader(row, roles, key, favorites));

  if (roles.title) {
    const title = document.createElement("h3");
    title.textContent = row[roles.title.name] ?? "";
    card.appendChild(title);
  }
  if (roles.subtitle) {
    const subtitle = document.createElement("p");
    subtitle.className = "card-subtitle";
    subtitle.textContent = row[roles.subtitle.name] ?? "";
    card.appendChild(subtitle);
  }

  const badgeValues = roles.badges.map((cfg) => row[cfg.name]).filter(Boolean);
  if (badgeValues.length > 0) {
    const badgeRow = document.createElement("div");
    badgeRow.className = "card-badges";
    badgeValues.forEach((value) => {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = value;
      badgeRow.appendChild(badge);
    });
    card.appendChild(badgeRow);
  }

  const locationValues = roles.locations.map((cfg) => row[cfg.name]).filter(Boolean);
  if (locationValues.length > 0) {
    card.appendChild(buildIconLine("card-location", SVG.pin, locationValues.join(", ")));
  }

  const addressValues = roles.addresses.map((cfg) => row[cfg.name]).filter(Boolean);
  if (addressValues.length > 0) {
    const address = document.createElement("p");
    address.className = "card-address";
    address.textContent = addressValues.join(" · ");
    card.appendChild(address);
  }

  roles.phones
    .map((cfg) => row[cfg.name])
    .filter(Boolean)
    .forEach((value) => card.appendChild(buildIconLine("card-phone", SVG.phone, value)));

  if (roles.chips.length > 0) {
    const chipRow = document.createElement("div");
    chipRow.className = "card-chips";
    roles.chips.forEach((cfg) => {
      const value = row[cfg.name];
      if (value == null || value === "") return;
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = value;
      chipRow.appendChild(chip);
    });
    if (chipRow.children.length > 0) card.appendChild(chipRow);
  }

  if (state.review.enabled && state.review.field) {
    const raw = Number(row[state.review.field]);
    if (!Number.isNaN(raw)) {
      card.appendChild(document.createElement("hr")).className = "card-divider";
      card.appendChild(buildReviewBlock(raw, key));
    }
  }

  const linkValue = roles.link ? row[roles.link.name] : null;
  if (linkValue && state.design.ctaLabel && isSafeUrl(linkValue)) {
    card.appendChild(buildCtaButton(linkValue));
  }

  return card;
}

function buildHeader(row, roles, key, favorites) {
  const header = document.createElement("div");
  header.className = "card-header";

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const favBtn = document.createElement("button");
  favBtn.type = "button";
  favBtn.className = "icon-btn";
  favBtn.title = t("favoriteAction");
  const isFavorite = favorites.has(key);
  favBtn.innerHTML = isFavorite ? SVG.heartFilled : SVG.heartOutline;
  favBtn.classList.toggle("is-favorite", isFavorite);
  favBtn.addEventListener("click", () => toggleFavorite(key, favBtn));
  actions.appendChild(favBtn);

  const shareBtn = document.createElement("button");
  shareBtn.type = "button";
  shareBtn.className = "icon-btn";
  shareBtn.title = t("shareAction");
  shareBtn.innerHTML = SVG.share;
  shareBtn.addEventListener("click", () => shareRow(row, roles, shareBtn));
  actions.appendChild(shareBtn);

  const avatar = document.createElement("div");
  avatar.className = "card-avatar";
  avatar.textContent = AVATAR_ICONS[state.design.icon] ?? AVATAR_ICONS.person;

  header.appendChild(avatar);
  header.appendChild(actions);
  return header;
}

function buildIconLine(className, svg, text) {
  const line = document.createElement("div");
  line.className = className;
  const icon = document.createElement("span");
  icon.className = "line-icon";
  icon.innerHTML = svg;
  const label = document.createElement("span");
  label.textContent = text;
  line.appendChild(label);
  line.appendChild(icon);
  return line;
}

function buildReviewBlock(rawValue, key) {
  const percent = Math.round((Math.max(0, Math.min(5, rawValue)) / 5) * 100);
  const rounded = Math.round(Math.max(0, Math.min(5, rawValue)));

  const wrap = document.createElement("div");
  wrap.className = "card-review";

  const top = document.createElement("div");
  top.className = "review-top";

  const stats = document.createElement("div");
  stats.className = "review-stats";
  const percentEl = document.createElement("span");
  percentEl.className = "review-percent";
  percentEl.textContent = `${percent}%`;
  const stars = document.createElement("span");
  stars.className = "card-stars";
  stars.textContent = "★".repeat(rounded) + "☆".repeat(5 - rounded);
  stats.append(percentEl, stars);

  top.appendChild(stats);
  top.appendChild(buildReactionButtons(key));
  wrap.appendChild(top);

  const caption = document.createElement("div");
  caption.className = "review-caption";
  caption.textContent = t("reviewCaption");
  wrap.appendChild(caption);

  return wrap;
}

function buildReactionButtons(key) {
  const reactions = getReactions();
  const current = reactions[key];

  const wrap = document.createElement("div");
  wrap.className = "card-reactions";

  const likeBtn = document.createElement("button");
  likeBtn.type = "button";
  likeBtn.className = "icon-btn";
  likeBtn.title = t("likeAction");
  likeBtn.innerHTML = SVG.chevronUp;
  likeBtn.classList.toggle("is-active", current === "like");

  const dislikeBtn = document.createElement("button");
  dislikeBtn.type = "button";
  dislikeBtn.className = "icon-btn";
  dislikeBtn.title = t("dislikeAction");
  dislikeBtn.innerHTML = SVG.chevronDown;
  dislikeBtn.classList.toggle("is-active", current === "dislike");

  likeBtn.addEventListener("click", () => setReaction(key, "like", likeBtn, dislikeBtn));
  dislikeBtn.addEventListener("click", () => setReaction(key, "dislike", dislikeBtn, likeBtn));

  wrap.append(likeBtn, dislikeBtn);
  return wrap;
}

function buildCtaButton(url) {
  const link = document.createElement("a");
  link.className = "card-cta";
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const icon = document.createElement("span");
  icon.className = "line-icon";
  icon.innerHTML = SVG.message;
  link.appendChild(document.createTextNode(state.design.ctaLabel));
  link.appendChild(icon);
  return link;
}

function isSafeUrl(value) {
  try {
    const url = new URL(String(value), window.location.href);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function matchesFilters(row) {
  return Object.entries(state.activeFilters).every(([field, value]) => {
    if (!value) return true;
    return String(row[field] ?? "").toLowerCase().includes(String(value).toLowerCase());
  });
}

function getFavorites() {
  try {
    return new Set(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]"));
  } catch {
    return new Set();
  }
}

function toggleFavorite(key, button) {
  const favorites = getFavorites();
  const nowFavorite = !favorites.has(key);
  if (nowFavorite) {
    favorites.add(key);
  } else {
    favorites.delete(key);
  }
  setStorageItem(FAVORITES_KEY, JSON.stringify([...favorites]));
  button.innerHTML = nowFavorite ? SVG.heartFilled : SVG.heartOutline;
  button.classList.toggle("is-favorite", nowFavorite);
}

function setStorageItem(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage is unreachable in a sandboxed iframe with no allow-same-origin;
    // the UI still reflects the toggle, it just won't persist across visits.
  }
}

function getReactions() {
  try {
    return JSON.parse(localStorage.getItem(REACTIONS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function setReaction(key, value, activeBtn, otherBtn) {
  const reactions = getReactions();
  const nowActive = reactions[key] !== value;
  if (nowActive) {
    reactions[key] = value;
  } else {
    delete reactions[key];
  }
  setStorageItem(REACTIONS_KEY, JSON.stringify(reactions));
  activeBtn.classList.toggle("is-active", nowActive);
  otherBtn.classList.remove("is-active");
}

async function shareRow(row, roles, button) {
  const title = roles.title ? String(row[roles.title.name] ?? "") : "";
  try {
    if (navigator.share) {
      await navigator.share({ title });
      return;
    }
    throw new Error("no-web-share");
  } catch {
    try {
      await navigator.clipboard.writeText(title);
      const original = button.title;
      button.title = t("shareCopied");
      setTimeout(() => {
        button.title = original;
      }, 1500);
    } catch {
      /* clipboard unavailable, silently ignore */
    }
  }
}
