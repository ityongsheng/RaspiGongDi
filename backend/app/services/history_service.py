from __future__ import annotations

from collections import Counter
from datetime import datetime, timedelta
from io import StringIO

import pandas as pd

from ..models.violation_event import ViolationEvent


class HistoryService:
    RANGE_MAP = {
        "today": 0,
        "7d": 7,
        "30d": 30,
        "all": None,
    }

    def list_events(self, range_key: str = "today", limit: int = 200) -> list[ViolationEvent]:
        query = ViolationEvent.query
        start_time = self._resolve_start_time(range_key)
        if start_time is not None:
            query = query.filter(ViolationEvent.event_time >= start_time)
        return query.order_by(ViolationEvent.event_time.desc()).limit(limit).all()

    def summary(self, range_key: str = "today") -> dict:
        events = self.list_events(range_key=range_key, limit=5000)
        by_type = Counter(event.violation_type for event in events)
        by_location = Counter(event.location for event in events)
        return {
            "total": len(events),
            "by_type": dict(by_type),
            "by_location": dict(by_location),
        }

    def export_csv(self, range_key: str = "today") -> str:
        events = self.list_events(range_key=range_key, limit=20000)
        rows = [
            {
                "id": e.id,
                "event_time": e.event_time.isoformat(),
                "location": e.location,
                "violation_type": e.violation_type,
                "confidence": e.confidence,
                "screenshot_path": e.screenshot_path,
            }
            for e in events
        ]
        df = pd.DataFrame(rows)
        buf = StringIO()
        df.to_csv(buf, index=False)
        return buf.getvalue()

    def _resolve_start_time(self, range_key: str) -> datetime | None:
        days = self.RANGE_MAP.get(range_key, 0)
        if days is None:
            return None
        now = datetime.utcnow()
        if days == 0:
            return datetime(now.year, now.month, now.day)
        return now - timedelta(days=days)
