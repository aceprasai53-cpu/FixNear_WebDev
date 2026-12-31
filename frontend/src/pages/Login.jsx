
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/auth';

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {
            const result = await loginUser(email, password);

            localStorage.setItem('token', result.token);
            localStorage.setItem('user', JSON.stringify(result.data));

            if (result.data.role === 'admin') {
                navigate('/admin-dashboard');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <Link to="/" className="auth-brand">FixNear</Link>

                <h1>Welcome Back</h1>
                <p className="auth-subtitle">
                    Sign in to continue to your FixNear account.
                </p>

                <form onSubmit={handleLogin}>
                    <input
                        type="email"
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                {error && <p className="auth-error">{error}</p>}

                <p className="auth-footer">
                    Don't have an account? <Link to="/register">Register</Link>
                </p>

                <Link to="/" className="back-home">
                    Back to Home
                </Link>
            </div>
        </div>
    );
}

export default Login;
