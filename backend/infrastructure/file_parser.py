import csv
import io

from openpyxl import load_workbook


def read_table(filename: str, file_bytes: bytes) -> tuple[list[str], list[dict]]:
    if filename.lower().endswith(".csv"):
        return _read_csv(file_bytes)
    return _read_xlsx(file_bytes)


def _read_csv(file_bytes: bytes) -> tuple[list[str], list[dict]]:
    text = file_bytes.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(text))
    rows = list(reader)
    return reader.fieldnames or [], rows


def _read_xlsx(file_bytes: bytes) -> tuple[list[str], list[dict]]:
    workbook = load_workbook(io.BytesIO(file_bytes), read_only=True, data_only=True)
    sheet = workbook.active
    rows_iter = sheet.iter_rows(values_only=True)

    headers = [str(cell) if cell is not None else "" for cell in next(rows_iter)]
    rows = []
    for raw_row in rows_iter:
        if all(cell is None for cell in raw_row):
            continue
        rows.append({headers[i]: raw_row[i] for i in range(len(headers))})

    return headers, rows
