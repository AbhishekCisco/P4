import { Link } from 'react-router-dom';

const quickLinks = [
  { to: '/components', number: '01', title: 'Build from components', detail: 'Compose a UI from employee cards and a data table.' },
  { to: '/state', number: '02', title: 'Make the UI interactive', detail: 'Try state, event handlers, and conditional rendering.' },
  { to: '/api', number: '03', title: 'Connect to an API', detail: 'Compare browser Fetch with Axios using live requests.' },
];

function Home() {
  return (
    <>
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">A HANDS-ON REACT WORKBOOK</p>
          <h1>Learn React by <em>changing</em> things.</h1>
          <p className="hero-summary">Follow working examples from JavaScript fundamentals to reusable UI, state, forms, effects, and API calls.</p>
          <Link className="primary-link" to="/javascript">Start with JavaScript <span aria-hidden="true">→</span></Link>
        </div>
        <div className="hero-index" aria-label="Course progress">
          <span className="hero-index-label">COURSE MAP</span>
          <strong>09</strong>
          <span>interactive lessons</span>
          <div className="index-bars" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div><p className="eyebrow">START HERE</p><h2>Choose a first experiment</h2></div>
          <span className="section-count">01 — 03</span>
        </div>
        <div className="quick-grid">
          {quickLinks.map((item) => (
            <Link className="quick-link" key={item.to} to={item.to}>
              <span className="quick-number">{item.number}</span>
              <span className="quick-text"><strong>{item.title}</strong><span>{item.detail}</span></span>
              <span className="quick-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="study-note">
        <span className="note-mark" aria-hidden="true">i</span>
        <div><strong>Read, run, then edit.</strong><p>Each lesson is backed by source files in <code>src/components</code> and <code>src/pages</code>. Change a value or handler and watch the browser respond.</p></div>
        <Link to="/about">React concepts <span aria-hidden="true">→</span></Link>
      </section>
    </>
  );
}

export default Home;
