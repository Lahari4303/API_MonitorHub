import { Routes, Route } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";
import { Toaster } from "sonner";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/Dashboard";
import Endpoints from "./pages/endpoints/Endpoints";
import AddEndpoint from "./pages/endpoints/AddEndpoint";
import EndpointDetails from "./pages/endpoints/EndpointDetails";
import Incidents from "./pages/incidents/Incidents";
import Analytics from "./pages/analytics/Analytics";
import Settings from "./pages/settings/Settings";
import ProtectedRoute from "./components/common/ProtectedRoutes";

function Overview() {
  return <h1 className="text-2xl font-bold">Overview Dashboard</h1>;
}

function Monitors() {
  return <h1 className="text-2xl font-bold">Monitors</h1>;
}


function App() {
  return (
    <>
      <Toaster position="top-right" richColors />

      <Routes>
       <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute/>}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/endpoints" element={<Endpoints  />} />
          <Route path="/endpoints/new" element={<AddEndpoint />} />
          <Route path="/endpoints/:id" element={<EndpointDetails />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        </Route>
      </Routes>
    </>
  );
}
export default App;
