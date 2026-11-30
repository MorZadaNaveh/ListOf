from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Literal, Optional

FilterType = Literal["dropdown", "radio", "autocomplete"]
ColumnRole = Literal["title", "subtitle", "filter", "display", "review", "ignore"]


@dataclass
class Column:
    name: str
    distinct_count: int
    is_numeric: bool
    suggested_role: ColumnRole
    suggested_filter_type: Optional[FilterType]


@dataclass
class Dataset:
    columns: list[Column]
    rows: list[dict[str, Any]]


@dataclass
class ColumnConfig:
    name: str
    role: ColumnRole
    filter_type: Optional[FilterType] = None


@dataclass
class ListConfig:
    columns: list[ColumnConfig]
    primary_color: str = "#00647B"
    accent_color: str = "#78B8C4"
    icon: str = "person"
    lang: str = "he"
