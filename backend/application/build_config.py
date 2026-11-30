from ..domain.entities import ColumnConfig, Dataset, ListConfig


def build_default_config(dataset: Dataset) -> ListConfig:
    """First text column becomes the title, second becomes the subtitle;
    everything else keeps its column-level suggestion. The user overrides
    all of this in the config step, this just saves them starting blank."""
    columns = []
    title_assigned = False
    subtitle_assigned = False

    for column in dataset.columns:
        role = column.suggested_role
        filter_type = column.suggested_filter_type

        if not title_assigned and not column.is_numeric:
            role, filter_type, title_assigned = "title", None, True
        elif not subtitle_assigned and not column.is_numeric and role != "title":
            role, filter_type, subtitle_assigned = "subtitle", None, True

        columns.append(ColumnConfig(name=column.name, role=role, filter_type=filter_type))

    return ListConfig(columns=columns)
