import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useEffect, useState } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import AdminUsers from "./pages/AdminUsers";

import ProtectedRoute from "./components/ProtectedRoute";

import api from "./api";

import "./index.css";


function Layout() {

  const navigate = useNavigate();

  const [role, setRole] = useState("");

  useEffect(() => {

    api.get("/me")
      .then((response) => {
        setRole(response.data.role);
      })
      .catch(() => {
        setRole("");
      });

  }, []);


  const logout = () => {

    localStorage.removeItem("access_token");

    navigate("/login", { replace: true });
  };


  return (

    <>

      <nav>

        <Link to="/dashboard">
          Dashboard
        </Link>

        <Link to="/employees">
          Employees
        </Link>

        {role === "ADMIN" && (

          <Link to="/admin/users">
            Manage Users
          </Link>
        )}

        <button onClick={logout}>
          Logout
        </button>

      </nav>

      <Outlet />

    </>
  );
}


function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/employees"
            element={<Employees />}
          />

          <Route
            path="/admin/users"
            element={<AdminUsers />}
          />

        </Route>

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;