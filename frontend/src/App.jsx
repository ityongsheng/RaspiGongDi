import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import HistoryPage from "./pages/HistoryPage";
import ModelPage from "./pages/ModelPage";
import DevicePage from "./pages/DevicePage";
import SystemConfigPage from "./pages/SystemConfigPage";
import ExportPage from "./pages/ExportPage";

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/model" element={<ModelPage />} />
        <Route path="/device" element={<DevicePage />} />
        <Route path="/system" element={<SystemConfigPage />} />
        <Route path="/export" element={<ExportPage />} />
      </Routes>
    </AppLayout>
  );
}
