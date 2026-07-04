import { useAuth } from "../context/AuthContext";
import DashboardEmployee from "./DashboardEmployee";
import DashboardAdmin from "./DashboardAdmin";

export default function Dashboard() {
  const { user } = useAuth();
  return user?.role === "admin" ? <DashboardAdmin /> : <DashboardEmployee />;
}
