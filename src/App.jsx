import { lazy, Suspense } from "react";
import HomePage from "./HomePage";

const AdminGate = lazy(() => import("./Components/AdminGate"));
const AdminDashboard = lazy(() => import("./Components/AdminDashboard"));
const CustomerDashboard = lazy(() => import("./Components/CustomerDashboard"));
const QuickProductManager = lazy(() => import("./Components/QuickProductManager"));
const FacebookManager = lazy(() => import("./Components/FacebookManager"));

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

  // ফেসবুক পেজ সহকারী: পোস্ট অনুমোদন, মেসেজ, সেটআপ
  if (currentPath === "/admin/facebook") {
    return (
      <Suspense fallback={null}>
        <AdminGate>
          <FacebookManager />
        </AdminGate>
      </Suspense>
    );
  }

  // গ্রাহকের নিজের ড্যাশবোর্ড
  if (currentPath === "/account") {
    return (
      <Suspense fallback={null}>
        <CustomerDashboard />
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
