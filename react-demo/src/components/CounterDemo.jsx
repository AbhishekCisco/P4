import { useState } from 'react';

function CounterDemo() {
  const [count, setCount] = useState(0);

  return (
    <div className="counter-demo">
      <div className="counter-value"><span>Current value</span><strong>{count}</strong></div>
      <div className="button-row">
        {/* The functional setter calculates from the latest state value. */}
        <button className="button button-dark" onClick={() => setCount((value) => value + 1)}>Increment +</button>
        <button className="button button-quiet" onClick={() => setCount((value) => value - 1)}>Decrement −</button>
        <button className="button button-quiet" onClick={() => setCount(0)}>Reset</button>
      </div>
      <p className="demo-caption">The functional setter reads the latest state value before calculating the next one.</p>
    </div>
  );
}

export default CounterDemo;