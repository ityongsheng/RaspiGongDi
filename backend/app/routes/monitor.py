from flask import Blueprint, jsonify

from ..services.monitor_service import MonitorService

monitor_bp = Blueprint("monitor", __name__)
monitor_service = MonitorService()
_initialized = False


def ensure_initialized() -> None:
    global _initialized
    if not _initialized:
        monitor_service.bootstrap()
        _initialized = True


@monitor_bp.get("/realtime")
def realtime_summary():
    ensure_initialized()
    return jsonify(monitor_service.get_realtime_summary())


@monitor_bp.post("/process/<int:device_id>")
def process_device(device_id: int):
    ensure_initialized()
    result = monitor_service.process_device_frame(device_id)
    status = 200 if result.get("ok") else 400
    return jsonify(result), status
