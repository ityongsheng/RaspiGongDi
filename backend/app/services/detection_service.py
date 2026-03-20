from __future__ import annotations

import random
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Any

import cv2
from flask import current_app

try:
    from ultralytics import YOLO
except Exception:  # pragma: no cover
    YOLO = None


@dataclass
class DetectionResult:
    violation_type: str
    confidence: float
    bbox: list[float]


class DetectionService:
    def __init__(self) -> None:
        self._model = None
        self._use_mock = True

    def initialize(self) -> None:
        model_path = current_app.config["MODEL_PATH"]
        if YOLO is None:
            self._use_mock = True
            return
        if not Path(model_path).exists():
            self._use_mock = True
            return
        self._model = YOLO(model_path)
        self._use_mock = False

    def infer_frame(self, frame: Any, confidence: float) -> list[DetectionResult]:
        if self._use_mock:
            return self._mock_detections(frame)

        results = self._model.predict(frame, conf=confidence, verbose=False)
        parsed: list[DetectionResult] = []
        for result in results:
            for box in result.boxes:
                cls_id = int(box.cls[0])
                parsed.append(
                    DetectionResult(
                        violation_type=str(self._model.names.get(cls_id, "unknown")),
                        confidence=float(box.conf[0]),
                        bbox=[float(x) for x in box.xyxy[0]],
                    )
                )
        return parsed

    def save_capture(self, frame: Any, capture_dir: str) -> str:
        ts = datetime.utcnow().strftime("%Y%m%d_%H%M%S_%f")
        path = Path(capture_dir) / f"capture_{ts}.jpg"
        cv2.imwrite(str(path), frame)
        return f"/static/captures/{path.name}"

    def _mock_detections(self, frame: Any) -> list[DetectionResult]:
        h, w = frame.shape[:2]
        options = ["no_helmet", "no_vest", "intrusion"]
        if random.random() < 0.65:
            return []
        return [
            DetectionResult(
                violation_type=random.choice(options),
                confidence=round(random.uniform(0.35, 0.93), 2),
                bbox=[w * 0.2, h * 0.2, w * 0.6, h * 0.8],
            )
        ]
