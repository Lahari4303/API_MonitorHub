
import { Outlet } from "react-router-dom";
import Navbar from "../components/common/Navbar";

function DashboardLayout() {
  return (
    <div className="min-h-screen bg-app-bg text-text-primary">
      <Navbar />

      <main className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
