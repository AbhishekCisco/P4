// Props are read-only inputs; this same component can render many employees.
function Employee({ id, name, role, salary }) {
  return (
    <article className="employee-card">
      <div className="employee-avatar" aria-hidden="true">
        {name.slice(0, 1).toUpperCase()}
      </div>
      <div className="employee-copy">
        <p className="employee-id">EMPLOYEE / {id}</p>
        <h3>{name}</h3>
        <p>{role}</p>
      </div>
      <strong className="employee-salary">${salary.toLocaleString()}</strong>
    </article>
  );
}

export default Employee;
