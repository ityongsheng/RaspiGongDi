import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { exportHistoryCsv, fetchHistoryEvents, fetchHistorySummary } from "../api/history";

const RANGE_OPTIONS = [
  { label: "今日", value: "today" },
  { label: "最近7天", value: "7d" },
  { label: "最近30天", value: "30d" },
  { label: "所有历史", value: "all" }
];

const COLORS = ["#2563eb", "#dc2626", "#16a34a", "#f59e0b", "#9333ea"];

export default function HistoryPage() {
  const [range, setRange] = useState("today");
  const [events, setEvents] = useState([]);
  const [summary, setSummary] = useState({ total: 0, by_type: {}, by_location: {} });

  useEffect(() => {
    const load = async () => {
      try {
        const [e, s] = await Promise.all([fetchHistoryEvents(range), fetchHistorySummary(range)]);
        setEvents(e);
        setSummary(s);
      } catch (error) {
        console.error(error);
      }
    };
    load();
  }, [range]);

  const pieData = Object.entries(summary.by_type || {}).map(([name, value]) => ({ name, value }));
  const barData = Object.entries(summary.by_location || {}).map(([name, value]) => ({ name, value }));

  const onExport = async () => {
    const blob = await exportHistoryCsv(range);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `history_${range}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <h2>历史统计分析</h2>
      <div className="toolbar">
        {RANGE_OPTIONS.map((item) => (
          <button
            key={item.value}
            className={range === item.value ? "btn active-btn" : "btn"}
            onClick={() => setRange(item.value)}
          >
            {item.label}
          </button>
        ))}
        <button className="btn primary-btn" onClick={onExport}>
          导出 CSV
        </button>
      </div>

      <section className="grid monitor-grid">
        <div className="card">
          <p className="card-title">违规类型占比（扇形图）</p>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={100} label>
                  {pieData.map((_, idx) => (
                    <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <p className="card-title">地点分布（柱状图）</p>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="card">
        <p className="card-title">历史记录（总数：{summary.total}）</p>
        <table>
          <thead>
            <tr>
              <th>时间戳</th>
              <th>地点</th>
              <th>违规类型</th>
              <th>置信度</th>
              <th>违规截图</th>
            </tr>
          </thead>
          <tbody>
            {events.map((item) => (
              <tr key={item.id}>
                <td>{new Date(item.event_time).toLocaleString()}</td>
                <td>{item.location}</td>
                <td>{item.violation_type}</td>
                <td>{Math.round(item.confidence * 100)}%</td>
                <td>
                  {item.screenshot_path ? (
                    <a href={`http://localhost:5000${item.screenshot_path}`} target="_blank">
                      查看截图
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
