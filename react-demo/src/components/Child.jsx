function Child({ sendData }) {
  return <button className="button button-dark" onClick={() => sendData('Hello from the child')}>Send data to parent</button>;
}

export default Child;