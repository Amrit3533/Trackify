import { useEffect, useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SetupRoutine from "./pages/SetupRoutine";
import Dashboard from "./pages/Dashboard";
import API from "./api/api";

function App() {
  // 1️⃣ Login state
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    setLoggedIn(false);
    setHasTemplate(null); // 🔥 important reset
  };

  // 2️⃣ Template exist karta hai ya nahi
  const [hasTemplate, setHasTemplate] = useState(null);

  // 3️⃣ Register / Login toggle
  const [showRegister, setShowRegister] = useState(false);

  // 4️⃣ Jab user login ho, tab template check karo
  useEffect(() => {
    if (loggedIn) {
      API.get("/routine/template")
        .then(res => {
          setHasTemplate(!!res.data);
        })
        .catch(() => {
          setHasTemplate(false);
        });
    }
  }, [loggedIn]);

  // 🔴 CASE 1: User logged in hi nahi
  if (!loggedIn) {
    return showRegister ? (
      <Register goToLogin={() => setShowRegister(false)} />
    ) : (
      <Login
        setLoggedIn={setLoggedIn}
        goToRegister={() => setShowRegister(true)}
      />
    );
  }

  // 🟡 CASE 2: Logged in hai, par template nahi bana
  if (hasTemplate === false) {
    return <SetupRoutine onDone={() => setHasTemplate(true)} />;
  }

  // 🟢 CASE 3: Logged in + template exists
  if (hasTemplate === true) {
    return <Dashboard onLogout={handleLogout} />;
  }

  // ⏳ Loading state
  return <div>Loading...</div>;
}

export default App;
