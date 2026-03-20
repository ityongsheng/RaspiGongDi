from __future__ import annotations

import json
from collections import Counter
from datetime import datetime, timedelta

import cv2
from flask import current_app

from .. import db
from ..models.device import Device
from ..models.violation_event import ViolationEvent
from ..utils.redis_client import get_redis
from .detection_service import DetectionService


class MonitorService:
    def __init__(self) -> None:
        self.detector = DetectionService()

    def bootstrap(self) -> None:
        self.detector.initialize()

    def process_device_frame(self, device_id: int) -> dict:
        device = Device.query.get_or_404(device_id)
        cap = cv2.VideoCapture(device.stream_url)
        ok, frame = cap.read()
        cap.release()

        if not ok or frame is None:
            return {"ok": False, "message": "无法读取视频流，请检查树莓派流地址"}

        detections = self.detector.infer_frame(frame, current_app.config["DEFAULT_CONFIDENCE"])
        saved_events = []

        for det in detections:
            screenshot_path = self.detector.save_capture(frame, current_app.config["CAPTURE_DIR"])
            event = ViolationEvent(
                device_id=device.id,
                location=device.location,
                violation_type=det.violation_type,
                confidence=det.confidence,
                screenshot_path=screenshot_path,
            )
            db.session.add(event)
            saved_events.append(event)

        device.last_heartbeat = datetime.utcnow()
        db.session.commit()

        self._cache_realtime_summary()
        return {
            "ok": True,
            "device_id": device.id,
            "detections": [e.to_dict() for e in saved_events],
            "heartbeat": device.last_heartbeat.isoformat(),
        }

    def get_realtime_summary(self) -> dict:
        redis_conn = get_redis()
        cached = redis_conn.get("monitor:realtime:summary")
        if cached:
            return json.loads(cached)

        summary = self._build_realtime_summary()
        redis_conn.setex("monitor:realtime:summary", 5, json.dumps(summary, ensure_ascii=False))
        return summary

    def _cache_realtime_summary(self) -> None:
        redis_conn = get_redis()
        summary = self._build_realtime_summary()
        redis_conn.setex("monitor:realtime:summary", 5, json.dumps(summary, ensure_ascii=False))

    def _build_realtime_summary(self) -> dict:
        now = datetime.utcnow()
        day_start = datetime(now.year, now.month, now.day)
        one_hour_ago = now - timedelta(hours=1)

        online_devices = Device.query.filter(Device.is_active.is_(True)).count()
        today_total = ViolationEvent.query.filter(ViolationEvent.event_time >= day_start).count()
        last_hour_events = ViolationEvent.query.filter(ViolationEvent.event_time >= one_hour_ago).all()
        recent_events = (
            ViolationEvent.query.order_by(ViolationEvent.event_time.desc()).limit(10).all()
        )

        type_counter = Counter([event.violation_type for event in last_hour_events])

        return {
            "timestamp": now.isoformat(),
            "online_devices": online_devices,
            "today_violation_total": today_total,
            "last_hour_total": len(last_hour_events),
            "last_hour_by_type": dict(type_counter),
            "recent_events": [event.to_dict() for event in recent_events],
        }
