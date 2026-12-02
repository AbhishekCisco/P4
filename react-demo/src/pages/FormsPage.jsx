import EmployeeForm from '../components/EmployeeForm.jsx';

function FormsPage() {
  return (
    <>
      <header className="lesson-intro"><p className="eyebrow">LESSON 05 / FORM STATE</p><h1>Keep the input and state in sync.</h1><p>A controlled input receives its value from React and reports edits through onChange.</p></header>
      <section className="demo-panel"><div className="section-heading"><div><p className="eyebrow">CONTROLLED COMPONENT</p><h2>Employee registration</h2></div><span className="section-count">FORM DEMO</span></div><EmployeeForm /></section>
      <section className="section-block"><div className="section-heading"><div><p className="eyebrow">STATE FLOW</p><h2>What each form prop does</h2></div></div><div className="comparison-table-wrap"><table className="data-table"><thead><tr><th>Code</th><th>Purpose</th></tr></thead><tbody><tr><td><code>useState('')</code></td><td>Initializes an empty value in state.</td></tr><tr><td><code>value={'{name}'}</code></td><td>Uses React state as the input value.</td></tr><tr><td><code>onChange</code></td><td>Reads each edit and updates state.</td></tr><tr><td><code>preventDefault()</code></td><td>Stops the browser's default form navigation.</td></tr></tbody></table></div></section>
    </>
  );
}

export default FormsPage;