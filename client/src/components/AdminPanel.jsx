import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminPanel = () => {
    const { user } = useContext(AuthContext);
    const [users, setUsers] = useState([]);
    const [newUser, setNewUser] = useState({ username: '', password: '', role: 'user' });
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const token = user?.token || JSON.parse(localStorage.getItem('user'))?.token;
            const res = await axios.get('/api/auth/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(res.data);
        } catch (err) {
            console.error("Failed to fetch users", err);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const token = user?.token || JSON.parse(localStorage.getItem('user'))?.token;
            await axios.post('/api/auth/register', newUser, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessage('User created successfully');
            setNewUser({ username: '', password: '', role: 'user' });
            fetchUsers();
        } catch (err) {
            setMessage(err.response?.data || "Error creating user");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            const token = user?.token || JSON.parse(localStorage.getItem('user'))?.token;
            await axios.delete(`/api/auth/users/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchUsers();
        } catch (err) {
            alert("Error deleting user");
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '1rem' }}>
            <button onClick={() => navigate('/')} style={{ marginBottom: '1rem', background: 'var(--surface-color)' }}>← Back to Chat</button>

            <h1 className="title" style={{ textAlign: 'left' }}>Admin Panel</h1>

            <div className="card" style={{ maxWidth: '100%', marginBottom: '2rem' }}>
                <h3>Create New User</h3>
                <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '1rem', marginTop: '1rem', alignItems: 'end' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Username</label>
                        <input
                            type="text"
                            value={newUser.username}
                            onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Password</label>
                        <input
                            type="text"
                            value={newUser.password}
                            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                            required
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Role</label>
                        <select
                            value={newUser.role}
                            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                borderRadius: 'var(--radius)',
                                background: 'var(--surface-color)',
                                color: 'white',
                                border: '1px solid var(--surface-color)',
                                outline: 'none'
                            }}
                        >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <button type="submit">Create</button>
                </form>
                {message && <p style={{ marginTop: '0.5rem', color: message.includes('Error') ? 'var(--error-color)' : 'var(--primary-color)' }}>{message}</p>}
            </div>

            <div className="card" style={{ maxWidth: '100%' }}>
                <h3>Existing Users</h3>
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {users.map(u => (
                        <div key={u.id} style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '1rem',
                            background: 'var(--surface-color)',
                            borderRadius: 'var(--radius)'
                        }}>
                            <div>
                                <span style={{ fontWeight: 'bold' }}>{u.username}</span>
                                <span style={{ marginLeft: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.1)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>{u.role}</span>
                            </div>
                            {u.username !== 'admin' && (
                                <button onClick={() => handleDelete(u.id)} style={{ background: 'var(--error-color)', padding: '0.5rem 1rem', fontSize: '0.875rem' }}>Delete</button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div >
    );
};

export default AdminPanel;
