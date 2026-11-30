from ..domain.column_inference import infer_column
from ..domain.entities import Dataset
from ..infrastructure.file_parser import read_table


def parse_file_to_dataset(filename: str, file_bytes: bytes) -> Dataset:
    headers, rows = read_table(filename, file_bytes)
    columns = [infer_column(name, [row.get(name) for row in rows]) for name in headers]
    return Dataset(columns=columns, rows=rows)
