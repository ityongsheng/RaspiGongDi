import { useState } from "react";
import { exportHistoryCsv } from "../api/history";

export default function ExportPage() {
  const [range, setRange] = useState("today");
  const [status, setStatus] = useState("");

  const runExport = async () => {
    setStatus("正在生成导出文件...");
    try {
      const blob = await exportHistoryCsv(range);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `gongdi_export_${range}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      setStatus("导出成功，文件已下载。");
    } catch (error) {
      console.error(error);
      setStatus("导出失败，请检查后端服务。");
    }
  };

  return (
    <div className="page">
      <h2>数据导出中心</h2>
      <section className="card">
        <div className="form-grid">
          <label>
            时间范围
            <select value={range} onChange={(e) => setRange(e.target.value)}>
              <option value="today">今日</option>
              <option value="7d">最近7天</option>
              <option value="30d">最近30天</option>
              <option value="all">所有历史</option>
            </select>
          </label>
          <button className="btn primary-btn" onClick={runExport}>
            生成导出文件
          </button>
        </div>
        <p className="card-hint">{status || "支持按时间范围导出历史违规记录（CSV）。"}</p>
      </section>
    </div>
  );
}
