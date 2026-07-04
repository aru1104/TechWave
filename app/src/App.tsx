import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import VerifyEmail from "./pages/VerifyEmail";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Attendance from "./pages/Attendance";
import Leave from "./pages/Leave";
import Payroll from "./pages/Payroll";
import AdminEmployees from "./pages/AdminEmployees";
import AdminEmployeeDetail from "./pages/AdminEmployeeDetail";
import AdminAttendance from "./pages/AdminAttendance";
import AdminLeave from "./pages/AdminLeave";
import AdminPayroll from "./pages/AdminPayroll";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/sign-in" replace />} />
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/sign-up" element={<SignUp />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute allow={["employee", "admin"]}><Profile /></ProtectedRoute>} />
      <Route path="/attendance" element={<ProtectedRoute allow={["employee"]}><Attendance /></ProtectedRoute>} />
      <Route path="/leave" element={<ProtectedRoute allow={["employee"]}><Leave /></ProtectedRoute>} />
      <Route path="/payroll" element={<ProtectedRoute allow={["employee"]}><Payroll /></ProtectedRoute>} />

      <Route path="/admin/employees" element={<ProtectedRoute allow={["admin"]}><AdminEmployees /></ProtectedRoute>} />
      <Route path="/admin/employees/:id" element={<ProtectedRoute allow={["admin"]}><AdminEmployeeDetail /></ProtectedRoute>} />
      <Route path="/admin/attendance" element={<ProtectedRoute allow={["admin"]}><AdminAttendance /></ProtectedRoute>} />
      <Route path="/admin/leave" element={<ProtectedRoute allow={["admin"]}><AdminLeave /></ProtectedRoute>} />
      <Route path="/admin/payroll" element={<ProtectedRoute allow={["admin"]}><AdminPayroll /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
