from datetime import datetime

from .. import db


class ViolationEvent(db.Model):
    __tablename__ = "violation_events"

    id = db.Column(db.BigInteger, primary_key=True)
    device_id = db.Column(db.Integer, db.ForeignKey("devices.id"), nullable=True)
    location = db.Column(db.String(128), nullable=False)
    violation_type = db.Column(db.String(64), nullable=False)
    confidence = db.Column(db.Float, nullable=False)
    screenshot_path = db.Column(db.String(512), nullable=True)
    event_time = db.Column(db.DateTime, default=datetime.utcnow, nullable=False, index=True)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "device_id": self.device_id,
            "location": self.location,
            "violation_type": self.violation_type,
            "confidence": self.confidence,
            "screenshot_path": self.screenshot_path,
            "event_time": self.event_time.isoformat(),
        }
