
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function ChangePassword() {
    const navigate = useNavigate();

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChangePassword = async (e) => {
        e.preventDefault();

        setMessage('');
        setError('');

        if (newPassword.length < 12) {
            setError('New password must be at least 12 characters.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('New passwords do not match.');
            return;
        }

        if (currentPassword === newPassword) {
            setError('New password must be different from the current password.');
            return;
        }

        setLoading(true);

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(
                'http://localhost:5000/api/auth/change-password',
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Password change failed.');
            }

            setMessage('Password changed successfully! Please log in again.');

            localStorage.removeItem('token');
            localStorage.removeItem('user');

            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');

            setTimeout(() => navigate('/login'), 2000);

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

                <h1>Change Password</h1>

                <p className="auth-subtitle">
                    Create a new password to secure your account.
                </p>

                <form onSubmit={handleChangePassword}>
                    <input
                        type="password"
                        placeholder="Current password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="New password (minimum 12 characters)"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        minLength={12}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        minLength={12}
                        required
                    />

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? 'Changing Password...' : 'Change Password'}
                    </button>
                </form>

                {message && <p className="auth-success">{message}</p>}
                {error && <p className="auth-error">{error}</p>}

                <Link to="/dashboard" className="back-home">
                    Back to Dashboard
                </Link>
            </div>
        </div>
    );
}

export default ChangePassword;
