import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchRealtimeSummary } from "../api/monitor";
import { getDevices } from "../api/management";
import StatCard from "../components/StatCard";

const COLORS = ["#1d4ed8", "#dc2626", "#059669", "#f59e0b"];

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [devices, setDevices] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, d] = await Promise.all([fetchRealtimeSummary(), getDevices()]);
        setSummary(s);
        setDevices(d);
      } catch (error) {
        console.error(error);
      }
    };
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, []);

  const barData = Object.entries(summary?.last_hour_by_type || {}).map(([name, value]) => ({
    name,
    value
  }));

  return (
    <div className="page">
      <h2>实时监控大屏</h2>
      <section className="grid stats-grid">
        <StatCard title="在线设备数" value={summary?.online_devices ?? 0} />
        <StatCard title="今日违规总数" value={summary?.today_violation_total ?? 0} />
        <StatCard title="近1小时告警" value={summary?.last_hour_total ?? 0} />
        <StatCard title="设备接入" value={devices.length} hint="树莓派摄像头流" />
      </section>

      <section className="grid monitor-grid">
        <div className="card">
          <p className="card-title">视频监控窗口（演示）</p>
          <div className="video-placeholder">
            前端可直接展示树莓派 MJPEG 地址，推理结果通过后端接口实时刷新
          </div>
        </div>
        <div className="card">
          <p className="card-title">近1小时违规类型</p>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value">
                  {barData.map((_, idx) => (
                    <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="card">
        <p className="card-title">最新告警记录</p>
        <table>
          <thead>
            <tr>
              <th>时间</th>
              <th>地点</th>
              <th>类型</th>
              <th>置信度</th>
              <th>截图</th>
            </tr>
          </thead>
          <tbody>
            {(summary?.recent_events || []).map((item) => (
              <tr key={item.id}>
                <td>{new Date(item.event_time).toLocaleString()}</td>
                <td>{item.location}</td>
                <td>{item.violation_type}</td>
                <td>{Math.round(item.confidence * 100)}%</td>
                <td>
                  {item.screenshot_path ? (
                    <a href={`http://localhost:5000${item.screenshot_path}`} target="_blank">
                      查看
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
