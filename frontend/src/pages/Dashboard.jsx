
import { Link } from 'react-router-dom';

function Dashboard() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    return (
        <div className="dashboard-page">
            <header className="dashboard-header">
                <Link to="/" className="auth-brand">FixNear</Link>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <Link
                        to="/change-password"
                        className="dashboard-logout"
                        style={{ textDecoration: 'none' }}
                    >
                        Change Password
                    </Link>

                    <button
                        className="dashboard-logout"
                        onClick={() => {
                            localStorage.removeItem('token');
                            localStorage.removeItem('user');
                            window.location.href = '/login';
                        }}
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="dashboard-content">
                <p className="section-tag">USER DASHBOARD</p>

                <h1>Welcome, {user.full_name || 'User'}!</h1>

                <p className="dashboard-description">
                    Manage your account and keep track of local problems
                    in your community.
                </p>

                <div className="dashboard-info-grid">
                    <div className="dashboard-info-card">
                        <span>Full Name</span>
                        <h3>{user.full_name || 'Not available'}</h3>
                    </div>

                    <div className="dashboard-info-card">
                        <span>Email Address</span>
                        <h3>{user.email || 'Not available'}</h3>
                    </div>

                    <div className="dashboard-info-card">
                        <span>Account Role</span>
                        <h3>{user.role || 'User'}</h3>
                    </div>

                    <div className="dashboard-info-card">
                        <span>Account Created</span>
                        <h3>
                            {user.created_at
                                ? new Date(user.created_at).toLocaleString()
                                : 'Not available'}
                        </h3>
                    </div>
                </div>

                <div className="dashboard-welcome-card">
                    <h2>Make your community better.</h2>

                    <p>
                        Found a pothole, drainage issue or another local
                        problem? Submit a report and help improve your area.
                    </p>

                    <div className="dashboard-action-links">
    <Link to="/report-problem" className="primary-button">
        Report a Problem
    </Link>

    <Link to="/explore-reports" className="explore-dashboard-button">
        Explore Reports
    </Link>
</div>
                </div>
            </main>
        </div>
    );
}

export default Dashboard;
