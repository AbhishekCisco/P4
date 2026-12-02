import { useEffect, useState } from 'react';

function FetchUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function loadUsers() {
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users', { signal: controller.signal });
        // Fetch resolves for HTTP errors too, so check the status before parsing JSON.
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        setUsers(await response.json());
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError(requestError.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadUsers();
    // Abort the request if this route is left before the response arrives.
    return () => controller.abort();
  }, []);

  if (loading) return <p className="api-state">Loading users with Fetch...</p>;
  if (error) return <p className="api-state error-state" role="alert">{error}</p>;
  if (users.length === 0) return <p className="api-state">No users returned.</p>;
  return <ul className="user-list">{users.slice(0, 5).map((user) => <li key={user.id}><strong>{user.name}</strong><span>{user.email}</span></li>)}</ul>;
}

export default FetchUsers;