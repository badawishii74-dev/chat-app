import { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import axios from 'axios';

const ChatRoom = () => {
    const { user, logout } = useContext(AuthContext);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [socket, setSocket] = useState(null);
    const messagesEndRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) return;

        const newSocket = io('/', {
            transports: ['websocket'],
            upgrade: false
        });

        setSocket(newSocket);

        newSocket.on('connect', () => {
            newSocket.emit('join_chat', user.username);
        });

        newSocket.on('receive_message', (message) => {
            setMessages((prev) => [...prev, message]);
        });

        // Fetch history
        axios.get('/api/messages').then(res => {
            setMessages(res.data);
        });

        return () => newSocket.disconnect();
    }, [user]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (newMessage.trim() && socket) {
            socket.emit('send_message', {
                sender_id: user.id,
                sender_username: user.username,
                content: newMessage
            });
            setNewMessage('');
        }
    };

    const formatTime = (isoString) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', maxWidth: '1200px', margin: '0 auto' }}>
            {/* Header */}
            <header style={{
                padding: '1rem',
                borderBottom: 'var(--glass-border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'var(--glass-bg)',
                backdropFilter: 'blur(12px)'
            }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Internal Chat</h2>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <span>{user?.username} ({user?.role})</span>
                    {user?.role === 'admin' && (
                        <button onClick={() => navigate('/admin')} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>Admin Panel</button>
                    )}
                    <button onClick={logout} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', background: 'var(--surface-color)' }}>Logout</button>
                </div>
            </header>

            {/* Chat Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {messages.map((msg, index) => (
                    <div key={index} style={{
                        alignSelf: msg.sender_username === user?.username ? 'flex-end' : 'flex-start',
                        maxWidth: '70%',
                        marginBottom: '0.5rem'
                    }}>
                        {!msg.system && msg.sender_username !== user?.username && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                                {msg.sender_username}
                            </div>
                        )}
                        <div style={{
                            background: msg.system ? 'transparent' : (msg.sender_username === user?.username ? 'var(--primary-color)' : 'var(--surface-color)'),
                            color: msg.system ? 'var(--text-secondary)' : 'white',
                            padding: msg.system ? '0' : '0.75rem 1rem',
                            borderRadius: msg.system ? '0' : 'var(--radius)',
                            textAlign: msg.system ? 'center' : 'left',
                            fontSize: msg.system ? '0.875rem' : '1rem',
                            borderTopRightRadius: msg.sender_username === user?.username ? '0' : 'var(--radius)',
                            borderTopLeftRadius: msg.sender_username !== user?.username ? '0' : 'var(--radius)'
                        }}>
                            {msg.content}
                            {!msg.system && (
                                <div style={{
                                    fontSize: '0.65rem',
                                    opacity: 0.7,
                                    textAlign: 'right',
                                    marginTop: '0.25rem'
                                }}>
                                    {formatTime(msg.timestamp)}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} style={{
                padding: '1rem',
                background: 'var(--glass-bg)',
                borderTop: 'var(--glass-border)',
                display: 'flex',
                gap: '0.5rem'
            }}>
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    style={{ flex: 1 }}
                />
                <button type="submit">Send</button>
            </form>
        </div >
    );
};

export default ChatRoom;
