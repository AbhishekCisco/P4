import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import api from "../api";

function Login() {

  const navigate = useNavigate();

  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {

    e.preventDefault();

    try {

      const formData = new URLSearchParams();

      formData.append("username", username);

      formData.append("password", password);

      const response = await api.post(
        "/login",
        formData,
        {
          headers: {
            "Content-Type":
              "application/x-www-form-urlencoded",
          },
        }
      );

      localStorage.setItem(
        "access_token",
        response.data.access_token
      );

      navigate("/dashboard");

    } catch (error) {

      setMessage(
        error.response?.data?.detail ||
        "Login failed"
      );
    }
  };

  return (

    <div className="auth-card">

      <h2>Employee Management Login</h2>

      <form onSubmit={handleLogin}>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) =>
            setUsername(e.target.value)
          }
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          required
        />

        <button type="submit">
          Login
        </button>

      </form>

      <p className="error">{message}</p>

      <Link to="/register">
        New user? Register
      </Link>

    </div>
  );
}

export default Login;