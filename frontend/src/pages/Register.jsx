
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { registerUser } from '../api/auth';

function Register() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (fullName.trim().length < 3) {
            setError('Full name must contain at least 3 characters.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError('Please enter a valid email address.');
            return;
        }

        if (password.length < 12) {
            setError('Password must be at least 12 characters long.');
            return;
        }

        setLoading(true);

        try {
            const result = await registerUser(
                fullName.trim(),
                email.trim(),
                password
            );

            setSuccess(result.message || 'Account created successfully!');

            setFullName('');
            setEmail('');
            setPassword('');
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

                <h1>Create Account</h1>

                <p className="auth-subtitle">
                    Join FixNear and help improve your community.
                </p>

                <form onSubmit={handleRegister}>
                    <input
                        type="text"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        minLength={3}
                    />

                    <input
                        type="email"
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Create a password (minimum 12 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={12}
                    />

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                {error && <p className="auth-error">{error}</p>}
                {success && <p className="auth-success">{success}</p>}

                <p className="auth-footer">
                    By creating an account, you agree to our{' '}
                    <Link to="/terms">Terms and Conditions</Link>
                    <br />
                    Already have an account? <Link to="/login">Login</Link>
                </p>

                <Link to="/" className="back-home">
                    Back to Home
                </Link>
            </div>
        </div>
    );
}

export default Register;
