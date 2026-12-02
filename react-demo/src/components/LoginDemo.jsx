import { useState } from 'react';

function LoginDemo() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <div className="login-demo">
      <div><p className="eyebrow">CONDITIONAL OUTPUT</p><h3>{isLoggedIn ? 'Welcome to Dashboard' : 'Please Login'}</h3><p>{isLoggedIn ? 'The signed-in view is visible.' : 'Login to access the dashboard.'}</p></div>
      <button className="button button-coral" onClick={() => setIsLoggedIn((value) => !value)}>{isLoggedIn ? 'Logout' : 'Login'}</button>
      <small>This is a UI demonstration only, not real authentication.</small>
    </div>
  );
}

export default LoginDemo;