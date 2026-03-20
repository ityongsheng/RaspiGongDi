import os

from flask import Flask
from flask_cors import CORS
from flask_migrate import Migrate
from flask_sqlalchemy import SQLAlchemy

from .config import Config

db = SQLAlchemy()
migrate = Migrate()


def create_app() -> Flask:
    app = Flask(__name__, static_folder="static")
    app.config.from_object(Config)

    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    os.makedirs(app.config["CAPTURE_DIR"], exist_ok=True)

    from .routes.health import health_bp
    from .routes.monitor import monitor_bp
    from .routes.history import history_bp
    from .routes.device import device_bp
    from .routes.model import model_bp
    from .routes.config import config_bp

    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(monitor_bp, url_prefix="/api/monitor")
    app.register_blueprint(history_bp, url_prefix="/api/history")
    app.register_blueprint(device_bp, url_prefix="/api/device")
    app.register_blueprint(model_bp, url_prefix="/api/model")
    app.register_blueprint(config_bp, url_prefix="/api/config")

    return app
