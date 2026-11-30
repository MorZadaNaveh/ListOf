from .entities import Column

RATING_KEYWORDS = ("rating", "score", "rank", "ציון", "דירוג")


def infer_column(name: str, values: list) -> Column:
    non_empty = [v for v in values if v not in (None, "")]
    distinct_count = len({str(v) for v in non_empty})
    is_numeric = bool(non_empty) and all(_is_numeric(v) for v in non_empty)

    lower_name = name.lower()

    if is_numeric and any(keyword in lower_name for keyword in RATING_KEYWORDS):
        role, filter_type = "review", None
    elif is_numeric:
        role, filter_type = "display", None
    elif distinct_count <= 4:
        role, filter_type = "filter", "radio"
    elif distinct_count <= 12:
        role, filter_type = "filter", "dropdown"
    else:
        role, filter_type = "filter", "autocomplete"

    return Column(
        name=name,
        distinct_count=distinct_count,
        is_numeric=is_numeric,
        suggested_role=role,
        suggested_filter_type=filter_type,
    )


def _is_numeric(value: object) -> bool:
    try:
        float(str(value).replace(",", ""))
        return True
    except ValueError:
        return False
