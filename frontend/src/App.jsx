
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Base from "./pages/Base";
import Home from "./pages/Home";
import ArchivedFlags from "./pages/ArchivedFlags";
import Login from "./pages/Login";

function ProtectedRoute() {
  const accessToken = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");

  if (!accessToken && !refreshToken) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function GuestRoute() {
  const accessToken = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");

  if (accessToken || refreshToken) {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}

function AppLayout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public landing page */}
        <Route path="/" element={<Base />} />

        {/* Login page - only for signed-out visitors */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Protected dashboard pages */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/archived" element={<ArchivedFlags />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
