
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { registerUser } from '../api/auth';

function Register() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [profilePicture, setProfilePicture] = useState(null);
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

        if (!profilePicture) {
            setError('Please upload your profile picture.');
            return;
        }

        const allowedTypes = ['image/jpeg', 'image/png'];

        if (!allowedTypes.includes(profilePicture.type)) {
            setError('Only JPG and PNG images are allowed.');
            return;
        }

        if (profilePicture.size > 10 * 1024 * 1024) {
            setError('Profile picture must be smaller than 10 MB.');
            return;
        }

        setLoading(true);

        try {
            const result = await registerUser(
                fullName.trim(),
                email.trim(),
                password,
                profilePicture
            );

            setSuccess(result.message || 'Account created successfully!');

            setFullName('');
            setEmail('');
            setPassword('');
            setProfilePicture(null);

            e.target.reset();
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

                    <label className="profile-upload-label">
                        Profile Picture (Required)
                    </label>

                    <input
                        type="file"
                        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                        onChange={(e) =>
                            setProfilePicture(e.target.files[0] || null)
                        }
                        required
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
