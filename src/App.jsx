import { Routes, Route, Navigate } from "react-router-dom";
import MenuPage from "./pages/MenuPage";
import AdminLogin from "./pages/AdminLogin";
import AdminLayout from "./pages/AdminLayout";
import AdminOrders from "./pages/AdminOrders";
import AdminMenu from "./pages/AdminMenu";
import AdminQR from "./pages/AdminQR";
import AdminSettings from "./pages/AdminSettings";

export default function App() {
  return (
    <Routes>
      {/* Customer side */}
      <Route path="/menu" element={<MenuPage />} />

      {/* Admin side */}
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route path="orders" element={<AdminOrders />} />
        <Route path="menu" element={<AdminMenu />} />
        <Route path="qr" element={<AdminQR />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/menu?table=T01" replace />} />
    </Routes>
  );
}
