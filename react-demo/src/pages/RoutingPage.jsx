import { Link } from 'react-router-dom';

const httpMethods = [['GET', 'Retrieve data'], ['POST', 'Create data'], ['PUT', 'Replace or update a resource'], ['PATCH', 'Partially update a resource'], ['DELETE', 'Remove a resource']];

function RoutingPage() {
  return (
    <>
      <header className="lesson-intro"><p className="eyebrow">LESSON 08 / NAVIGATION</p><h1>Change the page without reloading the document.</h1><p>React Router matches the browser URL to a page component inside this single-page application.</p></header>
      <section className="demo-panel"><div className="section-heading"><div><p className="eyebrow">ROUTES TO TRY</p><h2>Navigate between views</h2></div><span className="section-count">REACT ROUTER</span></div><div className="route-links"><Link to="/">Home <span aria-hidden="true">→</span></Link><Link to="/about">React concepts <span aria-hidden="true">→</span></Link><Link to="/components">Employees <span aria-hidden="true">→</span></Link><Link to="/employees/102">Dynamic employee profile <span aria-hidden="true">→</span></Link></div></section>
      <section className="section-block"><div className="section-heading"><div><p className="eyebrow">HTTP METHODS</p><h2>Common API operations</h2></div></div><div className="method-grid method-grid-five">{httpMethods.map(([method, meaning]) => <article key={method}><span className="method-name">{method}</span><p>{meaning}</p></article>)}</div></section>
      <section className="study-note"><span className="note-mark" aria-hidden="true">i</span><div><strong>Navigation is not security.</strong><p>Hiding a route in the client does not protect data. The backend must enforce authentication and authorization.</p></div></section>
    </>
  );
}

export default RoutingPage;