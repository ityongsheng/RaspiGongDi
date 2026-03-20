import { useEffect, useState } from "react";
import { activateModel, createModel, getModels } from "../api/management";

export default function ModelPage() {
  const [models, setModels] = useState([]);
  const [form, setForm] = useState({ version_name: "", model_path: "", confidence: 0.35 });

  const load = async () => {
    const data = await getModels();
    setModels(data);
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    await createModel(form);
    setForm({ version_name: "", model_path: "", confidence: 0.35 });
    load();
  };

  return (
    <div className="page">
      <h2>模型管理</h2>
      <section className="card">
        <form className="form-grid" onSubmit={onSubmit}>
          <input
            placeholder="模型版本名"
            value={form.version_name}
            onChange={(e) => setForm({ ...form, version_name: e.target.value })}
          />
          <input
            placeholder="模型文件路径"
            value={form.model_path}
            onChange={(e) => setForm({ ...form, model_path: e.target.value })}
          />
          <input
            type="number"
            step="0.01"
            min="0"
            max="1"
            value={form.confidence}
            onChange={(e) => setForm({ ...form, confidence: Number(e.target.value) })}
          />
          <button className="btn primary-btn" type="submit">
            新增模型
          </button>
        </form>
      </section>

      <section className="card">
        <table>
          <thead>
            <tr>
              <th>版本名</th>
              <th>路径</th>
              <th>置信度阈值</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {models.map((item) => (
              <tr key={item.id}>
                <td>{item.version_name}</td>
                <td>{item.model_path}</td>
                <td>{item.confidence}</td>
                <td>{item.is_active ? "使用中" : "待机"}</td>
                <td>
                  <button className="btn" onClick={() => activateModel(item.id).then(load)}>
                    切换为当前模型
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
