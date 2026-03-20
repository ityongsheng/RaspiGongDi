from datetime import datetime

from .. import db


class ModelVersion(db.Model):
    __tablename__ = "model_versions"

    id = db.Column(db.Integer, primary_key=True)
    version_name = db.Column(db.String(64), nullable=False, unique=True)
    model_path = db.Column(db.String(512), nullable=False)
    confidence = db.Column(db.Float, default=0.35, nullable=False)
    is_active = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "version_name": self.version_name,
            "model_path": self.model_path,
            "confidence": self.confidence,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat(),
        }
