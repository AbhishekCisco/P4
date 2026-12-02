import axios from 'axios';
import { useEffect, useState } from 'react';

function AxiosUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    axios.get('https://jsonplaceholder.typicode.com/users', { signal: controller.signal })
      .then((response) => setUsers(response.data))
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  if (loading) return <p className="api-state">Loading users with Axios...</p>;
  if (error) return <p className="api-state error-state" role="alert">{error}</p>;
  if (users.length === 0) return <p className="api-state">No users returned.</p>;
  return <ul className="user-list">{users.slice(0, 5).map((user) => <li key={user.id}><strong>{user.name}</strong><span>{user.email}</span></li>)}</ul>;
}

export default AxiosUsers;