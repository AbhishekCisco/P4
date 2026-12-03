import { useState, useEffect } from "react";

import api from "../api";

function Employees() {

  const [employees, setEmployees] = useState([]);

  const [role, setRole] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    department: "",
    salary: "",
  });


  // Load employees

  const loadEmployees = async () => {

    const response = await api.get("/employees");

    setEmployees(response.data);
  };


  // Load user role and employees

  useEffect(() => {

    const loadData = async () => {

      try {

        const response = await api.get("/me");

        setRole(response.data.role);

        await loadEmployees();

      } catch (error) {

        setMessage("Unable to load employees");
      }
    };

    loadData();

  }, []);


  // Handle form input

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };


  // Create or update employee

  const handleSubmit = async (e) => {

    e.preventDefault();

    const employeeData = {
      ...form,
      salary: Number(form.salary),
    };

    try {

      if (editingId !== null) {

        await api.put(
          `/employees/${editingId}`,
          employeeData
        );

        setMessage("Employee updated successfully");

      } else {

        await api.post("/employees", employeeData);

        setMessage("Employee created successfully");
      }

      setForm({
        name: "",
        department: "",
        salary: "",
      });

      setEditingId(null);

      await loadEmployees();

    } catch (error) {

      const detail = error.response?.data?.detail;

      setMessage(
        typeof detail === "string"
          ? detail
          : "Operation failed"
      );
    }
  };


  // Get employee by ID for editing

  const handleEdit = async (id) => {

    try {

      const response = await api.get(
        `/employees/${id}`
      );

      const employee = response.data;

      setEditingId(employee.id);

      setForm({
        name: employee.name,
        department: employee.department,
        salary: employee.salary,
      });

    } catch (error) {

      setMessage("Unable to fetch employee");
    }
  };


  // Delete employee

  const handleDelete = async (id) => {

    if (!window.confirm("Delete this employee?")) {
      return;
    }

    try {

      await api.delete(`/employees/${id}`);

      setMessage("Employee deleted successfully");

      await loadEmployees();

    } catch (error) {

      setMessage(
        error.response?.data?.detail ||
        "Delete failed"
      );
    }
  };


  return (

    <div className="panel">

      <h2>Employee Management</h2>

      <p>Current Role: {role}</p>

      <p>{message}</p>

      {role === "ADMIN" && (

        <form onSubmit={handleSubmit}>

          <input
            name="name"
            placeholder="Employee Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="department"
            placeholder="Department"
            value={form.department}
            onChange={handleChange}
            required
          />

          <input
            name="salary"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Salary"
            value={form.salary}
            onChange={handleChange}
            required
          />

          <button type="submit">

            {editingId !== null
              ? "Update Employee"
              : "Add Employee"}

          </button>

        </form>
      )}

      <table>

        <thead>

          <tr>

            <th>ID</th>

            <th>Name</th>

            <th>Department</th>

            <th>Salary</th>

            {role === "ADMIN" && <th>Actions</th>}

          </tr>

        </thead>

        <tbody>

          {employees.map((employee) => (

            <tr key={employee.id}>

              <td>{employee.id}</td>

              <td>{employee.name}</td>

              <td>{employee.department}</td>

              <td>{employee.salary}</td>

              {role === "ADMIN" && (

                <td>

                  <button
                    onClick={() =>
                      handleEdit(employee.id)
                    }
                  >
                    Edit
                  </button>

                  <button
                    className="danger"
                    onClick={() =>
                      handleDelete(employee.id)
                    }
                  >
                    Delete
                  </button>

                </td>
              )}

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}

export default Employees;