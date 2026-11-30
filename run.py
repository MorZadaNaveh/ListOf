from pathlib import Path

from flask import Flask, send_from_directory

from backend.api.routes import api

FRONTEND_DIR = Path(__file__).parent / "frontend"

app = Flask(__name__, static_folder=None)
app.register_blueprint(api)


@app.get("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.get("/<path:path>")
def static_files(path):
    return send_from_directory(FRONTEND_DIR, path)


if __name__ == "__main__":
    app.run(debug=True, port=5001)
