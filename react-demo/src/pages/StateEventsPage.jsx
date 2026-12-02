import CounterDemo from '../components/CounterDemo.jsx';
import ClassCounterDemo from '../components/ClassCounterDemo.jsx';
import LoginDemo from '../components/LoginDemo.jsx';

function StateEventsPage() {
  return (
    <>
      <header className="lesson-intro"><p className="eyebrow">LESSON 04 / INTERACTION</p><h1>State gives a component memory.</h1><p>When state changes, React renders the component again and updates the visible result.</p></header>
      <section className="demo-panel"><div className="section-heading"><div><p className="eyebrow">useState + onClick</p><h2>Counter application</h2></div><span className="section-count">STATE DEMO 01</span></div><CounterDemo /></section>
      <section className="demo-panel section-block"><div className="section-heading"><div><p className="eyebrow">CLASS STATE + setState</p><h2>Legacy class counter</h2></div><span className="section-count">STATE DEMO 02</span></div><ClassCounterDemo /></section>
      <section className="section-block"><div className="section-heading"><div><p className="eyebrow">TERNARY + CONDITIONAL CONTENT</p><h2>Login and logout state</h2></div><span className="section-count">STATE DEMO 02</span></div><LoginDemo /></section>
      <section className="study-note"><span className="note-mark" aria-hidden="true">→</span><div><strong>Pass a function, not its result.</strong><p><code>onClick={'{handleClick}'}</code> passes a handler. <code>onClick={'{handleClick()}'}</code> invokes it during render.</p></div></section>
    </>
  );
}

export default StateEventsPage;