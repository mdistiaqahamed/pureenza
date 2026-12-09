import HomePage from "./HomePage";
import AdminGate from "./Components/AdminGate";
import AdminDashboard from "./Components/AdminDashboard";
import AdminEntryButton from "./Components/AdminEntryButton";
import PublicProducts from "./Components/PublicProducts";

function App() {
  const currentPath = window.location.pathname.replace(/\/+$/, "");

  if (currentPath === "/admin") {
    return (
      <AdminGate>
        <AdminDashboard />
      </AdminGate>
    );
  }

  return (
    <>
      <HomePage />
      <PublicProducts />
      <AdminEntryButton />
    </>
  );
}

export default App;
