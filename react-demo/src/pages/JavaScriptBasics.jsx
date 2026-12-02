import { useState } from 'react';
import { addNumbers } from '../calculator.js';

const employee = { id: 101, name: 'Rahul', salary: 50000 };
const company = 'Example Ltd';
let currentSalary = 50000;
currentSalary = 60000;
const salaries = [25000, 50000, 75000];
const updatedEmployee = { ...employee, salary: 75000 };
const doubledSalaries = salaries.map((salary) => salary * 2);
const higherSalaries = salaries.filter((salary) => salary > 30000);

function JavaScriptBasics() {
  const [result, setResult] = useState(null);
  const { id, name, salary } = employee;
  const [firstNumber, secondNumber] = [10, 20];

  return (
    <>
      <header className="lesson-intro"><p className="eyebrow">LESSON 02 / THE LANGUAGE</p><h1>JavaScript patterns React uses every day.</h1><p>Destructuring, spread, array methods, modules, and arrow functions make component code easier to compose.</p></header>
      <section className="code-example-grid">
        <article className="code-panel"><div className="panel-topline"><span>00 / VARIABLES</span><span>BLOCK SCOPE</span></div><pre><code>{`const company = 'Example Ltd';
      let salary = 50000;
      salary = 60000;`}</code></pre><div className="output-row"><span>{company}</span><strong>${currentSalary.toLocaleString()}</strong></div></article>
        <article className="code-panel"><div className="panel-topline"><span>01 / DESTRUCTURING</span><span>OBJECT + ARRAY</span></div><pre><code>{`const { id, name, salary } = employee;
      const [first, second] = [10, 20];`}</code></pre><div className="output-row"><span>Employee</span><strong>{id} · {name} · ${salary.toLocaleString()}</strong></div><div className="output-row"><span>Array values</span><strong>{firstNumber}, {secondNumber}</strong></div></article>
        <article className="code-panel"><div className="panel-topline"><span>02 / SPREAD</span><span>IMMUTABLE UPDATE</span></div><pre><code>{`const updated = {
  ...employee,
  salary: 75000,
};`}</code></pre><div className="output-row"><span>Updated salary</span><strong>${updatedEmployee.salary.toLocaleString()}</strong></div></article>
      </section>
      <section className="section-block"><div className="section-heading"><div><p className="eyebrow">ARRAY METHODS</p><h2>Transform and select</h2></div></div><div className="method-grid"><article><span className="method-name">map()</span><p>Transforms every item into a new array.</p><code>[{doubledSalaries.join(', ')}]</code></article><article><span className="method-name">filter()</span><p>Keeps items that match a condition.</p><code>[{higherSalaries.join(', ')}]</code></article></div></section>
      <section className="interactive-example"><div><p className="eyebrow">NAMED EXPORT / IMPORT</p><h2>Call a helper from calculator.js</h2><p>The function below is imported from a separate ES module.</p></div><div className="calculator-result"><strong>{result ?? '10 + 20'}</strong><button className="button button-dark" onClick={() => setResult(addNumbers(10, 20))}>Calculate</button></div></section>
    </>
  );
}

export default JavaScriptBasics;