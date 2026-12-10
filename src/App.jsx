import { lazy, Suspense } from "react";
import HomePage from "./HomePage";

const AdminGate = lazy(() => import("./Components/AdminGate"));
const AdminDashboard = lazy(() => import("./Components/AdminDashboard"));
const QuickProductManager = lazy(() => import("./Components/QuickProductManager"));

function App() {
  const currentPath = window.location.pathname.replace(/\/+$/, "");

  // ছোট পণ্য-ম্যানেজার: শুধু পণ্য যোগ, মোছা ও দাম বদলানো
  if (currentPath === "/admin/products") {
    return (
      <Suspense fallback={null}>
        <AdminGate>
          <QuickProductManager />
        </AdminGate>
      </Suspense>
    );
  }

  if (currentPath === "/admin") {
    return (
      <Suspense fallback={null}>
        <AdminGate>
          <AdminDashboard />
        </AdminGate>
      </Suspense>
    );
  }

  return <HomePage />;
}

export default App;
