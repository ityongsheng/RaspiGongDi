import json

from ..utils.redis_client import get_redis


class ConfigService:
    KEY = "system:config"
    DEFAULT = {
        "alert_confidence_threshold": 0.35,
        "alert_cooldown_seconds": 5,
        "push_enabled": False,
        "site_name": "工地安全检测系统",
    }

    def get(self) -> dict:
        redis_conn = get_redis()
        data = redis_conn.get(self.KEY)
        if not data:
            redis_conn.set(self.KEY, json.dumps(self.DEFAULT, ensure_ascii=False))
            return self.DEFAULT
        return json.loads(data)

    def update(self, patch: dict) -> dict:
        current = self.get()
        current.update(patch)
        get_redis().set(self.KEY, json.dumps(current, ensure_ascii=False))
        return current
