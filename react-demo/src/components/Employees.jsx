import { Link } from 'react-router-dom';
import Employee from './Employee.jsx';
import EmployeeClass from './EmployeeClass.jsx';
import EmployeeList from './EmployeeList.jsx';

const employees = [
  { id: 101, name: 'Rahul Mehta', role: 'Frontend Developer', salary: 82000 },
  { id: 102, name: 'Amit Shah', role: 'Product Designer', salary: 76000 },
  { id: 103, name: 'Priya Nair', role: 'Engineering Lead', salary: 108000 },
];

function Employees() {
  return (
    <>
      <header className="lesson-intro"><p className="eyebrow">LESSON 03 / COMPONENTS + PROPS</p><h1>Small components, reusable data.</h1><p>`Employee` receives read-only props. Render it with different values to reuse the same UI structure.</p></header>
      <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">FUNCTION COMPONENT</p><h2>Employee cards</h2></div><span className="section-count">3 instances / 1 component</span></div>
        <div className="employee-grid">{employees.map((employee) => <Employee key={employee.id} {...employee} />)}</div>
      </section>
      <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">DYNAMIC RENDERING</p><h2>List with stable keys</h2></div></div>
        <EmployeeList employees={employees} />
      </section>
      <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">LEGACY SYNTAX</p><h2>Class component comparison</h2></div></div>
        <EmployeeClass employee={employees[0]} />
      </section>
      <section className="study-note"><span className="note-mark" aria-hidden="true">↗</span><div><strong>Try a route parameter.</strong><p>Each row links to a profile route that reads its ID with `useParams`.</p></div><Link to="/employees/101">Open Rahul's profile</Link></section>
    </>
  );
}

export default Employees;