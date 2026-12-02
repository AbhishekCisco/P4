import { Link } from 'react-router-dom';

function EmployeeList({ employees }) {
  // Stable IDs let React track rows when this list changes.
  return (
    <div className="comparison-table-wrap">
      <table className="data-table">
        <thead><tr><th>ID</th><th>Name</th><th>Role</th><th>Salary</th><th>Profile</th></tr></thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee.id}>
              <td>{employee.id}</td><td>{employee.name}</td><td>{employee.role}</td>
              <td>${employee.salary.toLocaleString()}</td>
              <td><Link className="table-link" to={`/employees/${employee.id}`}>View <span aria-hidden="true">→</span></Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EmployeeList;