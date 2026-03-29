#!/usr/bin/env python3
"""Kettlebell Training App — Flask server.

Serves template.html on /, stores workout data as JSON.
Runs on port 8888, binds to 0.0.0.0 for phone access.
"""

import json
import os
from datetime import datetime
from pathlib import Path

from flask import Flask, jsonify, request

app = Flask(__name__)

SCRIPT_DIR = Path(__file__).resolve().parent
DATA_DIR = SCRIPT_DIR / "data"
DATA_FILE = DATA_DIR / "workouts.json"
TEMPLATE = (SCRIPT_DIR / "template.html").read_text()


def _load_data():
    if DATA_FILE.exists():
        try:
            return json.loads(DATA_FILE.read_text())
        except (json.JSONDecodeError, IOError):
            pass
    return {"workouts": [], "nextSession": "A", "blockWeek": 1}


def _save_data(data):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    DATA_FILE.write_text(json.dumps(data, indent=2))


@app.route("/")
def index():
    data = json.dumps(_load_data())
    html = TEMPLATE.replace("/*__INITIAL_DATA__*/", f"var __INITIAL_DATA__ = {data};")
    return html


@app.route("/api/data")
def api_get_data():
    return jsonify(_load_data())


@app.route("/api/data", methods=["POST"])
def api_save_data():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400
    _save_data(data)
    return jsonify({"ok": True})


@app.route("/api/workout", methods=["POST"])
def api_save_workout():
    workout = request.get_json()
    if not workout:
        return jsonify({"error": "No workout data"}), 400
    data = _load_data()
    data["workouts"].append(workout)
    # Advance session
    order = ["A", "B", "C"]
    curr = data.get("nextSession", "A")
    idx = order.index(curr) if curr in order else 0
    data["nextSession"] = order[(idx + 1) % 3]
    _save_data(data)
    return jsonify({"ok": True, "nextSession": data["nextSession"]})


@app.route("/api/settings", methods=["POST"])
def api_save_settings():
    settings = request.get_json()
    if not settings:
        return jsonify({"error": "No settings"}), 400
    data = _load_data()
    if "nextSession" in settings:
        data["nextSession"] = settings["nextSession"]
    if "blockWeek" in settings:
        data["blockWeek"] = settings["blockWeek"]
    _save_data(data)
    return jsonify({"ok": True})


@app.route("/api/export")
def api_export():
    return jsonify(_load_data())


@app.route("/api/import", methods=["POST"])
def api_import():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data"}), 400
    _save_data(data)
    return jsonify({"ok": True})


if __name__ == "__main__":
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Kettlebell App running at http://0.0.0.0:8888")
    print(f"PID: {os.getpid()}")
    app.run(host="0.0.0.0", port=8888, debug=False, threaded=True)
