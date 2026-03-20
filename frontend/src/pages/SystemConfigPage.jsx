import { useEffect, useState } from "react";
import { getSystemConfig, updateSystemConfig } from "../api/management";

export default function SystemConfigPage() {
  const [config, setConfig] = useState({
    alert_confidence_threshold: 0.35,
    alert_cooldown_seconds: 5,
    push_enabled: false,
    site_name: "工地安全检测系统"
  });

  useEffect(() => {
    getSystemConfig().then(setConfig);
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    const updated = await updateSystemConfig(config);
    setConfig(updated);
    alert("系统配置已保存");
  };

  return (
    <div className="page">
      <h2>系统配置管理</h2>
      <section className="card">
        <form className="form-grid" onSubmit={onSubmit}>
          <label>
            系统名称
            <input
              value={config.site_name}
              onChange={(e) => setConfig({ ...config, site_name: e.target.value })}
            />
          </label>
          <label>
            告警阈值
            <input
              type="number"
              min="0"
              max="1"
              step="0.01"
              value={config.alert_confidence_threshold}
              onChange={(e) =>
                setConfig({ ...config, alert_confidence_threshold: Number(e.target.value) })
              }
            />
          </label>
          <label>
            告警冷却时间（秒）
            <input
              type="number"
              min="1"
              value={config.alert_cooldown_seconds}
              onChange={(e) =>
                setConfig({ ...config, alert_cooldown_seconds: Number(e.target.value) })
              }
            />
          </label>
          <label>
            推送开关
            <select
              value={String(config.push_enabled)}
              onChange={(e) => setConfig({ ...config, push_enabled: e.target.value === "true" })}
            >
              <option value="false">关闭</option>
              <option value="true">开启</option>
            </select>
          </label>
          <button className="btn primary-btn" type="submit">
            保存配置
          </button>
        </form>
      </section>
    </div>
  );
}
