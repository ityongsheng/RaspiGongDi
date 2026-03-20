import { useEffect, useState } from "react";
import { createDevice, getDevices, updateDevice } from "../api/management";
import { processDeviceFrame } from "../api/monitor";

export default function DevicePage() {
  const [devices, setDevices] = useState([]);
  const [form, setForm] = useState({
    name: "",
    location: "",
    stream_url: "",
    protocol: "mjpeg"
  });

  const load = async () => {
    setDevices(await getDevices());
  };

  useEffect(() => {
    load();
  }, []);

  const onCreate = async (e) => {
    e.preventDefault();
    await createDevice(form);
    setForm({ name: "", location: "", stream_url: "", protocol: "mjpeg" });
    load();
  };

  const toggleActive = async (item) => {
    await updateDevice(item.id, { is_active: !item.is_active });
    load();
  };

  const processOnce = async (item) => {
    await processDeviceFrame(item.id);
    load();
  };

  return (
    <div className="page">
      <h2>设备管理（树莓派）</h2>
      <section className="card">
        <form className="form-grid" onSubmit={onCreate}>
          <input
            placeholder="设备名称"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            placeholder="地点"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <input
            placeholder="流地址（MJPEG/RTSP）"
            value={form.stream_url}
            onChange={(e) => setForm({ ...form, stream_url: e.target.value })}
          />
          <button className="btn primary-btn" type="submit">
            添加设备
          </button>
        </form>
      </section>

      <section className="card">
        <table>
          <thead>
            <tr>
              <th>设备名</th>
              <th>地点</th>
              <th>流地址</th>
              <th>在线状态</th>
              <th>最近心跳</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.location}</td>
                <td>{item.stream_url}</td>
                <td>{item.is_active ? "在线" : "停用"}</td>
                <td>{item.last_heartbeat ? new Date(item.last_heartbeat).toLocaleString() : "-"}</td>
                <td className="actions">
                  <button className="btn" onClick={() => toggleActive(item)}>
                    {item.is_active ? "停用" : "启用"}
                  </button>
                  <button className="btn" onClick={() => processOnce(item)}>
                    拉流检测一次
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
