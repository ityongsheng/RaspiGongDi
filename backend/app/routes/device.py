from flask import Blueprint, jsonify, request

from .. import db
from ..models.device import Device

device_bp = Blueprint("device", __name__)


@device_bp.get("/list")
def list_devices():
    devices = Device.query.order_by(Device.id.desc()).all()
    return jsonify([d.to_dict() for d in devices])


@device_bp.post("/create")
def create_device():
    data = request.get_json(force=True)
    device = Device(
        name=data["name"],
        location=data["location"],
        stream_url=data["stream_url"],
        protocol=data.get("protocol", "mjpeg"),
        is_active=bool(data.get("is_active", True)),
    )
    db.session.add(device)
    db.session.commit()
    return jsonify(device.to_dict()), 201


@device_bp.put("/update/<int:device_id>")
def update_device(device_id: int):
    device = Device.query.get_or_404(device_id)
    data = request.get_json(force=True)
    for key in ["name", "location", "stream_url", "protocol", "is_active"]:
        if key in data:
            setattr(device, key, data[key])
    db.session.commit()
    return jsonify(device.to_dict())
