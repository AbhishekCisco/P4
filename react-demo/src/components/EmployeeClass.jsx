import { Component } from 'react';

// This class component is included to compare legacy syntax with Employee.jsx.
class EmployeeClass extends Component {
  render() {
    const { id, name, role, salary } = this.props.employee;

    return (
      <article className="employee-card">
        <div className="employee-avatar" aria-hidden="true">{name.slice(0, 1)}</div>
        <div className="employee-copy">
          <p className="employee-id">CLASS COMPONENT / {id}</p>
          <h3>{name}</h3>
          <p>{role}</p>
        </div>
        <strong className="employee-salary">${salary.toLocaleString()}</strong>
      </article>
    );
  }
}

export default EmployeeClass;