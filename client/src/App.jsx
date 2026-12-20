import { Routes, Route, Navigate, Link } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import AppLayout from "./layouts/AppLayout";
import LoginPage from "./pages/LoginPage";
import { ROLES } from "./constants/roles";

const { ADMIN, COMMANDER, OFFICER } = ROLES;

// TEMPORARY placeholder, replaced by real pages in the next phases
const Placeholder = ({ title }) => (
  <div className="rounded bg-white p-6 shadow">
    <h1 className="text-xl font-bold">{title}</h1>
    <p className="text-gray-500">Coming in the next phase.</p>
  </div>
);

const Unauthorized = () => (
  <div className="flex h-screen flex-col items-center justify-center gap-3">
    <h1 className="text-2xl font-bold">Not authorized</h1>
    <p className="text-gray-500">You don't have permission to view this page.</p>
    <Link to="/dashboard" className="text-blue-600 underline">Back to dashboard</Link>
  </div>
);

const NotFound = () => (
  <div className="flex h-screen flex-col items-center justify-center gap-3">
    <h1 className="text-2xl font-bold">Page not found</h1>
    <Link to="/dashboard" className="text-blue-600 underline">Back to dashboard</Link>
  </div>
);

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Must be logged in */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Placeholder title="Dashboard" />} />

          <Route element={<RoleRoute allowedRoles={[ADMIN, COMMANDER, OFFICER]} />}>
            <Route path="/purchases" element={<Placeholder title="Purchases" />} />
            <Route path="/transfers" element={<Placeholder title="Transfers" />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ADMIN, COMMANDER]} />}>
            <Route path="/assignments" element={<Placeholder title="Assignments & Expenditures" />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}