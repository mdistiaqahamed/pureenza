import HomePage from "./HomePage";
import AdminGate from "./Components/AdminGate";
import AdminDashboard from "./Components/AdminDashboard";
import QuickProductManager from "./Components/QuickProductManager";

function App() {
  const currentPath = window.location.pathname.replace(/\/+$/, "");

  // ছোট পণ্য-ম্যানেজার: শুধু পণ্য যোগ, মোছা ও দাম বদলানো
  if (currentPath === "/admin/products") {
    return (
      <AdminGate>
        <QuickProductManager />
      </AdminGate>
    );
  }

  if (currentPath === "/admin") {
    return (
      <AdminGate>
        <AdminDashboard />
      </AdminGate>
    );
  }

  return <HomePage />;
}

export default App;
