import { useState } from 'react';

function EmployeeForm() {
  const [name, setName] = useState('');
  const [salary, setSalary] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="form-demo-grid">
      <form className="employee-form" onSubmit={handleSubmit}>
        <label htmlFor="employee-name">Employee name</label>
        {/* React state is the source of truth for both input values. */}
        <input id="employee-name" type="text" value={name} onChange={(event) => { setName(event.target.value); setSubmitted(false); }} placeholder="e.g. Maya Chen" required />
        <label htmlFor="employee-salary">Monthly salary</label>
        <input id="employee-salary" type="number" min="0" value={salary} onChange={(event) => { setSalary(event.target.value); setSubmitted(false); }} placeholder="e.g. 65000" required />
        <button className="button button-dark" type="submit">Register employee <span aria-hidden="true">→</span></button>
      </form>
      <div className="form-preview" aria-live="polite">
        <p className="eyebrow">LIVE STATE VALUES</p>
        <dl><div><dt>Name</dt><dd>{name || '—'}</dd></div><div><dt>Salary</dt><dd>{salary ? `$${Number(salary).toLocaleString()}` : '—'}</dd></div></dl>
        {submitted && <p className="success-message">{name} is ready to register.</p>}
      </div>
    </div>
  );
}

export default EmployeeForm;