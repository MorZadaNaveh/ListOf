import { state } from "./state.js";
import { t } from "./i18n.js";

export function renderFilterBar(container, onChange) {
  container.innerHTML = "";
  state.activeFilters = {};

  state.columnConfigs
    .filter((cfg) => cfg.role === "filter")
    .forEach((cfg) => {
      const values = distinctValues(cfg.name);
      const wrap = document.createElement("div");
      wrap.className = "filter-control";

      const label = document.createElement("label");
      label.textContent = cfg.name;
      wrap.appendChild(label);

      if (cfg.filter_type === "dropdown") {
        wrap.appendChild(buildDropdown(cfg, values, onChange));
      } else if (cfg.filter_type === "radio") {
        buildRadioGroup(cfg, values, onChange).forEach((el) => wrap.appendChild(el));
      } else {
        wrap.appendChild(buildAutocomplete(cfg, values, onChange));
      }

      container.appendChild(wrap);
    });
}

function distinctValues(field) {
  return [...new Set(state.rows.map((r) => r[field]).filter((v) => v != null && v !== ""))]
    .map(String)
    .sort((a, b) => a.localeCompare(b));
}

function buildDropdown(cfg, values, onChange) {
  const select = document.createElement("select");
  select.appendChild(makeOption("", t("allOption")));
  values.forEach((v) => select.appendChild(makeOption(v, v)));
  select.addEventListener("change", () => {
    state.activeFilters[cfg.name] = select.value || null;
    onChange();
  });
  return select;
}

function buildRadioGroup(cfg, values, onChange) {
  const groupName = `filter_${cfg.name}`;
  const options = [["", t("allOption"), true], ...values.map((v) => [v, v, false])];
  return options.map(([value, text, checked]) => {
    const wrap = document.createElement("label");
    wrap.className = "radio-option";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = groupName;
    input.value = value;
    input.checked = checked;
    input.addEventListener("change", () => {
      state.activeFilters[cfg.name] = value || null;
      onChange();
    });
    wrap.appendChild(input);
    wrap.append(text);
    return wrap;
  });
}

function buildAutocomplete(cfg, values, onChange) {
  const input = document.createElement("input");
  input.type = "text";
  const listId = `datalist_${cfg.name}`;
  input.setAttribute("list", listId);

  const datalist = document.createElement("datalist");
  datalist.id = listId;
  values.forEach((v) => datalist.appendChild(makeOption(v, v)));

  input.addEventListener("input", () => {
    state.activeFilters[cfg.name] = input.value || null;
    onChange();
  });

  const fragment = document.createDocumentFragment();
  fragment.append(input, datalist);
  return fragment;
}

function makeOption(value, text) {
  const opt = document.createElement("option");
  opt.value = value;
  opt.textContent = text;
  return opt;
}
