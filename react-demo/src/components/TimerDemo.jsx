import { useEffect, useState } from 'react';

function TimerDemo() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timerId = window.setInterval(() => setSeconds((value) => value + 1), 1000);

    // Cleanup stops the interval when React removes this component.
    return () => window.clearInterval(timerId);
  }, []);

  return (
    <div className="timer-demo">
      <span className="timer-face" aria-label={`${seconds} seconds elapsed`}>{String(seconds).padStart(2, '0')}</span>
      <div><p className="eyebrow">INTERVAL EFFECT</p><p>Seconds elapsed while this component is mounted.</p></div>
    </div>
  );
}

export default TimerDemo;