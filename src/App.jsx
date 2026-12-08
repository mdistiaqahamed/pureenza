
import HomePage from "./HomePage";
import AdminGate from "./Components/AdminGate";
import AdminDashboard from "./Components/AdminDashboard";

function App() {
  const currentPath = window.location.pathname.replace(/\/+$/, "");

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
