from flask import Blueprint, jsonify, request

from .. import db
from ..models.model_version import ModelVersion

model_bp = Blueprint("model", __name__)


@model_bp.get("/list")
def model_list():
    rows = ModelVersion.query.order_by(ModelVersion.id.desc()).all()
    return jsonify([r.to_dict() for r in rows])


@model_bp.post("/create")
def model_create():
    data = request.get_json(force=True)
    row = ModelVersion(
        version_name=data["version_name"],
        model_path=data["model_path"],
        confidence=float(data.get("confidence", 0.35)),
        is_active=bool(data.get("is_active", False)),
    )
    if row.is_active:
        ModelVersion.query.update({ModelVersion.is_active: False})
    db.session.add(row)
    db.session.commit()
    return jsonify(row.to_dict()), 201


@model_bp.post("/activate/<int:model_id>")
def model_activate(model_id: int):
    row = ModelVersion.query.get_or_404(model_id)
    ModelVersion.query.update({ModelVersion.is_active: False})
    row.is_active = True
    db.session.commit()
    return jsonify(row.to_dict())
