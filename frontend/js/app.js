import { exportList, uploadFile } from "./api.js";
import { state } from "./state.js";
import { getLang, setLang, t } from "./i18n.js";
import { renderColumnsConfig } from "./configView.js";
import { renderFilterBar } from "./filterBar.js";
import { renderCards } from "./cardView.js";

const uploadStep = document.getElementById("uploadStep");
const configStep = document.getElementById("configStep");
const previewStep = document.getElementById("previewStep");

document.getElementById("langHe").addEventListener("click", () => switchLang("he"));
document.getElementById("langEn").addEventListener("click", () => switchLang("en"));

function switchLang(lang) {
  setLang(lang);
  document.getElementById("langHe").classList.toggle("active", lang === "he");
  document.getElementById("langEn").classList.toggle("active", lang === "en");
}

document.getElementById("fileInput").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const data = await uploadFile(file);
  state.rows = data.rows;
  state.columns = data.columns;

  renderColumnsConfig(document.getElementById("columnsConfig"), data.columns, data.suggestedConfig);
  populateReviewFieldOptions(data.columns);

  uploadStep.classList.add("hidden");
  configStep.classList.remove("hidden");
});

function populateReviewFieldOptions(columns) {
  const select = document.getElementById("reviewField");
  select.innerHTML = "";
  columns
    .filter((c) => c.is_numeric)
    .forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.name;
      opt.textContent = c.name;
      // Numeric columns like "Phone" would otherwise win by DOM order over
      // the actual rating column, so defer to the backend's own inference.
      if (c.suggested_role === "review") opt.selected = true;
      select.appendChild(opt);
    });
}

document.getElementById("reviewsEnabled").addEventListener("change", (event) => {
  document.getElementById("reviewFieldWrap").classList.toggle("hidden", !event.target.checked);
});

document.getElementById("buildBtn").addEventListener("click", () => {
  state.design.primaryColor = document.getElementById("primaryColor").value;
  state.design.accentColor = document.getElementById("accentColor").value;
  state.design.icon = document.getElementById("iconSelect").value;
  state.design.ctaLabel = document.getElementById("ctaLabel").value.trim();
  state.design.pageTitle = document.getElementById("pageTitle").value.trim();
  state.review.enabled = document.getElementById("reviewsEnabled").checked;
  state.review.field = document.getElementById("reviewField").value || null;

  configStep.classList.add("hidden");
  previewStep.classList.remove("hidden");

  renderFilterBar(document.getElementById("filterBar"), refreshCards);
  refreshCards();
});

document.getElementById("exportBtn").addEventListener("click", async () => {
  const button = document.getElementById("exportBtn");
  button.disabled = true;
  try {
    const blob = await exportList({
      rows: state.rows,
      columnConfigs: state.columnConfigs,
      design: state.design,
      review: state.review,
      lang: getLang(),
    });
    downloadBlob(blob, exportFilename());
  } catch {
    alert(t("exportError"));
  } finally {
    button.disabled = false;
  }
});

function exportFilename() {
  const slug = (state.design.pageTitle || "listof-export")
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "listof-export"}.html`;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function refreshCards() {
  renderCards(document.getElementById("cardGrid"));
}

document.getElementById("copyEmbedBtn").addEventListener("click", async () => {
  const urlInput = document.getElementById("embedUrl");
  const output = document.getElementById("embedCodeOutput");
  const rawUrl = urlInput.value.trim();

  if (!rawUrl) {
    alert(t("embedUrlRequired"));
    return;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    parsedUrl = null;
  }
  if (!parsedUrl || parsedUrl.protocol !== "https:") {
    alert(t("embedUrlInvalid"));
    return;
  }

  const snippet = buildEmbedSnippet(parsedUrl.href);
  output.value = snippet;
  try {
    await navigator.clipboard.writeText(snippet);
    alert(t("embedCopied"));
  } catch {
    /* clipboard unavailable; the textarea still holds the code to copy manually */
  }
});

function buildEmbedSnippet(url) {
  const safeUrl = url.replace(/"/g, "&quot;");
  return [
    `<iframe id="listof-frame" src="${safeUrl}" style="width:100%;border:0;display:block;" scrolling="no"></iframe>`,
    "<script>",
    "window.addEventListener(\"message\", function (event) {",
    "  if (event.data && event.data.type === \"listof:resize\") {",
    "    var frame = document.getElementById(\"listof-frame\");",
    "    if (frame) frame.style.height = event.data.height + \"px\";",
    "  }",
    "});",
    "</script>",
  ].join("\n");
}
