function About() {
  return (
    <>
      <header className="lesson-intro">
        <p className="eyebrow">LESSON 01 / THE MODEL</p>
        <h1>React describes the interface as data changes.</h1>
        <p>React is a JavaScript library for building interactive interfaces from independent, reusable components.</p>
      </header>

      <section className="concept-grid">
        <article className="concept-panel concept-panel-dark"><span className="concept-number">A</span><h2>Describe</h2><p>Write components that describe the UI for current props and state. JSX is the markup-like syntax used in these examples.</p></article>
        <article className="concept-panel concept-panel-lime"><span className="concept-number">B</span><h2>Reconcile</h2><p>React compares rendered output between renders and commits necessary changes to the browser DOM.</p></article>
        <article className="concept-panel concept-panel-coral"><span className="concept-number">C</span><h2>Compose</h2><p>Build a component tree. Props flow down from parent to child; callback props let children request parent updates.</p></article>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">TERMS TO KNOW</p><h2>Virtual representation and browser DOM</h2></div></div>
        <div className="comparison-table-wrap">
          <table className="data-table">
            <thead><tr><th>Browser DOM</th><th>React rendered output</th></tr></thead>
            <tbody>
              <tr><td>The actual document displayed by the browser.</td><td>An in-memory description produced by rendering components.</td></tr>
              <tr><td>Managed by browser APIs.</td><td>Compared during reconciliation; React commits necessary updates.</td></tr>
              <tr><td>Updates can trigger style calculation, layout, and painting.</td><td>Not a second visible document, and not a guarantee every update is faster.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="study-note"><span className="note-mark" aria-hidden="true">!</span><div><strong>One-way data flow is a useful default.</strong><p>A child does not mutate its parent's props. The parent owns state and passes a callback when a child needs to request a change.</p></div></section>
    </>
  );
}

export default About;
