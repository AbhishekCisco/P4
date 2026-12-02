import { Component } from 'react';

class ClassCounterDemo extends Component {
  state = { count: 0 };

  increment = () => {
    this.setState(({ count }) => ({ count: count + 1 }));
  };

  decrement = () => {
    this.setState(({ count }) => ({ count: count - 1 }));
  };

  render() {
    const { count } = this.state;

    return (
      <div className="counter-demo">
        <div className="counter-value"><span>Class state</span><strong>{count}</strong></div>
        <div className="button-row">
          <button className="button button-dark" onClick={this.increment}>Increment +</button>
          <button className="button button-quiet" onClick={this.decrement}>Decrement −</button>
          <button className="button button-quiet" onClick={() => this.setState({ count: 0 })}>Reset</button>
        </div>
      </div>
    );
  }
}

export default ClassCounterDemo;