import AxiosUsers from '../components/AxiosUsers.jsx';
import FetchUsers from '../components/FetchUsers.jsx';

function ApiPage() {
  return (
    <>
      <header className="lesson-intro"><p className="eyebrow">LESSON 07 / NETWORK REQUESTS</p><h1>Fetch data, represent every request state.</h1><p>These demos request sample user records. They show loading, error, and success states and cancel requests when unmounted.</p></header>
      <section className="api-grid">
        <article className="api-panel"><div className="panel-topline"><span>BUILT INTO THE BROWSER</span><span>FETCH</span></div><h2>Fetch API</h2><p>Check response.ok, then parse JSON with response.json().</p><FetchUsers /></article>
        <article className="api-panel api-panel-accent"><div className="panel-topline"><span>THIRD-PARTY CLIENT</span><span>AXIOS</span></div><h2>Axios</h2><p>Reads JSON automatically and rejects non-success HTTP responses.</p><AxiosUsers /></article>
      </section>
      <section className="section-block"><div className="section-heading"><div><p className="eyebrow">QUICK COMPARISON</p><h2>Fetch and Axios</h2></div></div><div className="comparison-table-wrap"><table className="data-table"><thead><tr><th>Fetch</th><th>Axios</th></tr></thead><tbody><tr><td>Built into modern browsers.</td><td>Installed project dependency.</td></tr><tr><td>Call response.json() to parse a JSON body.</td><td>Parses JSON response bodies automatically.</td></tr><tr><td>Check response.ok for HTTP errors.</td><td>Rejects non-success HTTP statuses by default.</td></tr><tr><td>No built-in interceptors.</td><td>Provides request and response interceptors.</td></tr></tbody></table></div></section>
    </>
  );
}

export default ApiPage;