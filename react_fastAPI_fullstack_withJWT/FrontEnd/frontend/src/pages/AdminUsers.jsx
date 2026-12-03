import { useState, useEffect } from "react";

import api from "../api";

function AdminUsers() {

  const [users, setUsers] = useState([]);

  const [message, setMessage] = useState("");

  useEffect(() => {

    api.get("/admin/users")

      .then((response) => {

        setUsers(response.data);
      })

      .catch((error) => {

        setMessage(
          error.response?.data?.detail ||
          "Unable to fetch users"
        );
      });

  }, []);

  return (

    <div className="panel">

      <h2>Registered Users - Admin Portal</h2>

      <p className="error">{message}</p>

      <table>

        <thead>

          <tr>
            <th>ID</th>
            <th>Username</th>
            <th>Email</th>
            <th>Role</th>
          </tr>

        </thead>

        <tbody>

          {users.map((user) => (

            <tr key={user.id}>

              <td>{user.id}</td>

              <td>{user.username}</td>

              <td>{user.email}</td>

              <td>{user.role}</td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}

export default AdminUsers;