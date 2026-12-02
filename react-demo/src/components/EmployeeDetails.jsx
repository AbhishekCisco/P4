import { Link, useParams } from 'react-router-dom';

const employeeNames = { 101: 'Rahul Mehta', 102: 'Amit Shah', 103: 'Priya Nair' };

function EmployeeDetails() {
  const { employeeId } = useParams();
  const name = employeeNames[employeeId];

  return (
    <section className="lesson-intro">
      <p className="eyebrow">DYNAMIC ROUTE /employees/:employeeId</p>
      <h1>{name ?? 'Employee not found'}</h1>
      <p>`useParams()` reads the `employeeId` value from the current URL.</p>
      <p className="route-value">Route parameter: <code>{employeeId}</code></p>
      <Link className="text-link" to="/components">← Back to employees</Link>
    </section>
  );
}

export default EmployeeDetails;