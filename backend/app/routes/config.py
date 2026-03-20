from flask import Blueprint, jsonify, request

from ..services.config_service import ConfigService

config_bp = Blueprint("config", __name__)
service = ConfigService()


@config_bp.get("")
def get_config():
    return jsonify(service.get())


@config_bp.put("")
def update_config():
    patch = request.get_json(force=True)
    return jsonify(service.update(patch))
