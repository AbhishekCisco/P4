import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import api from "../api";

function Register() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      await api.post("/register", form);

      alert("Registration successful");

      navigate("/login");

    } catch (error) {

      const detail = error.response?.data?.detail;

      setMessage(
        typeof detail === "string"
          ? detail
          : "Registration failed. Check your input."
      );
    }
  };

  return (

    <div className="auth-card">

      <h2>User Registration</h2>

      <form onSubmit={handleSubmit}>

        <input
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={handleChange}
          minLength={3}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          minLength={8}
          required
        />

        <button type="submit">
          Register
        </button>

      </form>

      <p className="error">{message}</p>

      <Link to="/login">
        Already registered? Login
      </Link>

    </div>
  );
}

export default Register;