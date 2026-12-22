import { Routes, Route, Navigate, Link } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import AppLayout from "./layouts/AppLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import PurchasesPage from "./pages/PurchasesPage";
import TransfersPage from "./pages/TransfersPage";
import AssignmentsPage from "./pages/AssignmentsPage";
import { ROLES } from "./constants/roles";

//Destructuring from roles object ---> in constants
const { ADMIN, COMMANDER, OFFICER } = ROLES;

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

     
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route element={<RoleRoute allowedRoles={[ADMIN, COMMANDER, OFFICER]} />}>
            <Route path="/purchases" element={<PurchasesPage />} />
            <Route path="/transfers" element={<TransfersPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ADMIN, COMMANDER]} />}>
            <Route path="/assignments" element={<AssignmentsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}