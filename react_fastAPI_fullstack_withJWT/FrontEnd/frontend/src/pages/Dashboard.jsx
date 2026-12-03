import { useState, useEffect } from "react";

import api from "../api";

function Dashboard() {

  const [user, setUser] = useState(null);

  const [dashboard, setDashboard] = useState(null);

  const [message, setMessage] = useState("");

  useEffect(() => {

    const loadData = async () => {

      try {

        const [userResponse, dashboardResponse] =
          await Promise.all([
            api.get("/me"),
            api.get("/dashboard"),
          ]);

        setUser(userResponse.data);

        setDashboard(dashboardResponse.data);

      } catch (error) {

        setMessage("Unable to load dashboard");
      }
    };

    loadData();

  }, []);

  if (message) {
    return <p>{message}</p>;
  }

  if (!user || !dashboard) {
    return <p>Loading dashboard...</p>;
  }

  return (

    <div className="panel">

      <h2>{dashboard.message}</h2>

      <h3>My Profile</h3>

      <p>User ID: {user.id}</p>

      <p>Username: {user.username}</p>

      <p>Email: {user.email}</p>

      <p>Role: {user.role}</p>

      <h3>
        Total Employees:
        {" "}
        {dashboard.total_employees}
      </h3>

    </div>
  );
}

export default Dashboard;