from datetime import datetime

from .. import db


class Device(db.Model):
    __tablename__ = "devices"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(64), nullable=False, unique=True)
    location = db.Column(db.String(128), nullable=False)
    stream_url = db.Column(db.String(512), nullable=False)
    protocol = db.Column(db.String(32), default="mjpeg", nullable=False)
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    last_heartbeat = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "location": self.location,
            "stream_url": self.stream_url,
            "protocol": self.protocol,
            "is_active": self.is_active,
            "last_heartbeat": self.last_heartbeat.isoformat() if self.last_heartbeat else None,
            "created_at": self.created_at.isoformat(),
        }
