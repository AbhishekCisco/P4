import { useState } from 'react';
import Child from './Child.jsx';

function ParentDemo() {
  const [message, setMessage] = useState('The child has not sent a message yet.');

  return (
    <div className="parent-demo">
      <div className="parent-box">
        <p className="eyebrow">PARENT OWNS THE STATE</p>
        <p className="parent-message" aria-live="polite">{message}</p>
        {/* The child calls this parent-owned setter through its sendData prop. */}
        <Child sendData={setMessage} />
      </div>
    </div>
  );
}

export default ParentDemo;