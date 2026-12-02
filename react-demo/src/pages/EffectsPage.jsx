import { useEffect, useState } from 'react';
import TimerDemo from '../components/TimerDemo.jsx';

function DocumentTitleDemo() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `Lesson counter: ${count}`;
    return () => { document.title = previousTitle; };
  }, [count]);

  return <div className="title-demo"><div><p className="eyebrow">DEPENDENCY: [count]</p><h3>Document title: {count}</h3></div><button className="button button-dark" onClick={() => setCount((value) => value + 1)}>Increment title count</button></div>;
}

function EffectsPage() {
  return (
    <>
      <header className="lesson-intro"><p className="eyebrow">LESSON 06 / EXTERNAL SYSTEMS</p><h1>Effects synchronize React with the outside world.</h1><p>Use an effect for timers, browser APIs, subscriptions, and network connections. Return cleanup for work that must stop.</p></header>
      <section className="demo-panel"><div className="section-heading"><div><p className="eyebrow">EMPTY DEPENDENCY ARRAY</p><h2>Timer with cleanup</h2></div><span className="section-count">EFFECT DEMO 01</span></div><TimerDemo /></section>
      <section className="section-block"><div className="section-heading"><div><p className="eyebrow">DEPENDENCY: [count]</p><h2>Synchronize the document title</h2></div><span className="section-count">EFFECT DEMO 02</span></div><DocumentTitleDemo /></section>
      <section className="section-block"><div className="section-heading"><div><p className="eyebrow">DEPENDENCIES</p><h2>When setup runs again</h2></div></div><div className="comparison-table-wrap"><table className="data-table"><thead><tr><th>Dependency argument</th><th>Behavior</th></tr></thead><tbody><tr><td>No array</td><td>After every committed render.</td></tr><tr><td><code>[]</code></td><td>After mount; Strict Mode adds a development setup/cleanup check.</td></tr><tr><td><code>[count]</code></td><td>After mount and when count changes.</td></tr></tbody></table></div></section>
    </>
  );
}

export default EffectsPage;