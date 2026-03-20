import { NavLink } from "react-router-dom";

const MENUS = [
  { to: "/dashboard", label: "监控大屏" },
  { to: "/history", label: "历史统计" },
  { to: "/model", label: "模型管理" },
  { to: "/device", label: "设备管理" },
  { to: "/system", label: "系统配置" },
  { to: "/export", label: "数据导出" }
];

export default function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1>工地安全检测</h1>
        <nav>
          {MENUS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}
