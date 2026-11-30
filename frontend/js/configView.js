import { state } from "./state.js";
import { t } from "./i18n.js";

const ROLES = [
  "title",
  "subtitle",
  "badge",
  "location",
  "address",
  "phone",
  "link",
  "filter",
  "display",
  "review",
  "ignore",
];
const FILTER_TYPES = ["dropdown", "radio", "autocomplete"];

export function renderColumnsConfig(container, columns, suggestedConfig) {
  container.innerHTML = "";
  state.columnConfigs = suggestedConfig.columns.map((c) => ({ ...c }));

  columns.forEach((col, idx) => {
    const cfg = state.columnConfigs[idx];
    const row = document.createElement("div");
    row.className = "column-row";

    const label = document.createElement("span");
    label.className = "column-name";
    label.textContent = col.name;
    row.appendChild(label);

    const roleSelect = document.createElement("select");
    ROLES.forEach((role) => {
      const opt = document.createElement("option");
      opt.value = role;
      opt.textContent = t(`role${capitalize(role)}`);
      if (role === cfg.role) opt.selected = true;
      roleSelect.appendChild(opt);
    });

    const filterTypeSelect = document.createElement("select");
    filterTypeSelect.classList.toggle("hidden", cfg.role !== "filter");
    FILTER_TYPES.forEach((ft) => {
      const opt = document.createElement("option");
      opt.value = ft;
      opt.textContent = t(`filter${capitalize(ft)}`);
      if (ft === cfg.filter_type) opt.selected = true;
      filterTypeSelect.appendChild(opt);
    });

    roleSelect.addEventListener("change", () => {
      cfg.role = roleSelect.value;
      cfg.filter_type = cfg.role === "filter" ? cfg.filter_type || "dropdown" : null;
      filterTypeSelect.classList.toggle("hidden", cfg.role !== "filter");
    });
    filterTypeSelect.addEventListener("change", () => {
      cfg.filter_type = filterTypeSelect.value;
    });

    row.appendChild(roleSelect);
    row.appendChild(filterTypeSelect);
    container.appendChild(row);
  });
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
