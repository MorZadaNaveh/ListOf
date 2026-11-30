from dataclasses import asdict

from flask import Blueprint, Response, jsonify, request

from ..application.build_config import build_default_config
from ..application.build_export import build_export_html
from ..application.parse_file import parse_file_to_dataset

api = Blueprint("api", __name__)


@api.post("/api/parse")
def parse():
    upload = request.files.get("file")
    if upload is None or not upload.filename:
        return jsonify({"error": "no file uploaded"}), 400

    dataset = parse_file_to_dataset(upload.filename, upload.read())
    config = build_default_config(dataset)

    return jsonify(
        {
            "rows": dataset.rows,
            "columns": [asdict(c) for c in dataset.columns],
            "suggestedConfig": asdict(config),
        }
    )


@api.post("/api/export")
def export():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "invalid payload"}), 400

    rows = payload.get("rows")
    column_configs = payload.get("columnConfigs")
    if not isinstance(rows, list) or not isinstance(column_configs, list):
        return jsonify({"error": "rows and columnConfigs are required"}), 400

    html_doc = build_export_html(
        rows=rows,
        column_configs=column_configs,
        design=payload.get("design") or {},
        review=payload.get("review") or {},
        lang=payload.get("lang") or "he",
    )

    return Response(
        html_doc,
        mimetype="text/html",
        headers={"Content-Disposition": 'attachment; filename="listof-export.html"'},
    )
