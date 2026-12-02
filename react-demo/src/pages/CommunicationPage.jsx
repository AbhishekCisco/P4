import ParentDemo from '../components/ParentDemo.jsx';

function CommunicationPage() {
  return (
    <>
      <header className="lesson-intro"><p className="eyebrow">LESSON 09 / CALLBACK PROPS</p><h1>A child can ask its parent to update state.</h1><p>The parent passes a callback down as a prop. The child calls that function with the data it wants to send.</p></header>
      <section className="demo-panel"><div className="section-heading"><div><p className="eyebrow">PARENT → CHILD → PARENT</p><h2>Send a message upward</h2></div><span className="section-count">CALLBACK DEMO</span></div><ParentDemo /></section>
      <section className="code-panel code-panel-wide"><div className="panel-topline"><span>THE DATA FLOW</span><span>CALLBACK PROP</span></div><pre><code>{`// Parent owns state and passes a setter down.
<Child sendData={setMessage} />

// Child invokes the callback in response to a click.
sendData('Hello from the child');`}</code></pre></section>
    </>
  );
}

export default CommunicationPage;