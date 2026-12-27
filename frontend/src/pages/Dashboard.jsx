
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { updateProfilePicture } from '../api/auth';
import { getReports, deleteReport } from '../api/reports';

function Dashboard() {
    const [user, setUser] = useState(() =>
        JSON.parse(localStorage.getItem('user') || '{}')
    );

    const [selectedPicture, setSelectedPicture] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const [myReports, setMyReports] = useState([]);
    const [reportsLoading, setReportsLoading] = useState(true);
    const [reportsError, setReportsError] = useState('');

    const profilePictureUrl = user.profile_picture
        ? `http://localhost:5000/${user.profile_picture}`
        : null;

    // Load reports submitted by the logged-in user
    const loadMyReports = async () => {
        try {
            setReportsLoading(true);
            setReportsError('');

            const reports = await getReports();

            const userReports = reports.filter(
                (report) => Number(report.user_id) === Number(user.id)
            );

            setMyReports(userReports);
        } catch (err) {
            setReportsError(err.message || 'Failed to load your reports.');
        } finally {
            setReportsLoading(false);
        }
    };

    useEffect(() => {
        loadMyReports();
    }, []);

    // Validate selected profile picture
    const handlePictureChange = (event) => {
        const file = event.target.files[0];

        setError('');
        setSuccess('');

        if (!file) {
            setSelectedPicture(null);
            return;
        }

        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            setError('Only JPG, JPEG and PNG images are allowed.');
            event.target.value = '';
            setSelectedPicture(null);
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError('Image size must not exceed 10 MB.');
            event.target.value = '';
            setSelectedPicture(null);
            return;
        }

        setSelectedPicture(file);
    };

    // Upload new profile picture
    const handlePictureUpload = async () => {
        if (!selectedPicture) {
            setError('Please select a profile picture first.');
            return;
        }

        try {
            setLoading(true);
            setError('');
            setSuccess('');

            const result = await updateProfilePicture(selectedPicture);

            const updatedUser = {
                ...user,
                ...result.data,
            };

            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
            setSelectedPicture(null);

            const fileInput = document.getElementById('profile-picture-input');

            if (fileInput) {
                fileInput.value = '';
            }

            setSuccess('Profile picture updated successfully.');
        } catch (err) {
            setError(err.message || 'Profile picture upload failed.');
        } finally {
            setLoading(false);
        }
    };

    // Delete report
    const handleDeleteReport = async (reportId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this report? This action cannot be undone.'
        );

        if (!confirmed) return;

        try {
            await deleteReport(reportId);

            setMyReports((previousReports) =>
                previousReports.filter(
                    (report) => report.id !== reportId
                )
            );
        } catch (err) {
            alert(err.message || 'Failed to delete report.');
        }
    };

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

                {/* Profile Information */}
                <section className="dashboard-profile-section">
                    <div className="dashboard-profile-image">
                        {profilePictureUrl ? (
                            <img
                                src={profilePictureUrl}
                                alt="User profile"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                }}
                            />
                        ) : (
                            <span>
                                {user.full_name
                                    ? user.full_name.charAt(0).toUpperCase()
                                    : 'U'}
                            </span>
                        )}
                    </div>

                    <div className="dashboard-profile-details">
                        <h2>{user.full_name || 'User'}</h2>
                        <p>{user.email || 'Email not available'}</p>
                        <span className="dashboard-role">
                            {user.role || 'User'}
                        </span>
                    </div>
                </section>

                {/* Redesigned Profile Picture Upload */}
                <section className="dashboard-picture-upload">
                    <div className="profile-upload-header">
                        <h3>Update Profile Picture</h3>
                        <p>Choose a new picture for your FixNear account.</p>
                    </div>

                    <div className="profile-upload-area">
                        <div className="profile-upload-icon">
                            <span>↑</span>
                        </div>

                        <h4>Upload your profile picture</h4>

                        <p className="profile-upload-description">
                            JPG or PNG · Maximum 10 MB
                        </p>

                        <div className="profile-upload-controls">
                            <label
                                htmlFor="profile-picture-input"
                                className="choose-picture-button"
                            >
                                Choose Image
                            </label>

                            <input
                                id="profile-picture-input"
                                className="profile-picture-input"
                                type="file"
                                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                                onChange={handlePictureChange}
                            />

                            <span className="selected-picture-name">
                                {selectedPicture
                                    ? selectedPicture.name
                                    : 'No image selected'}
                            </span>
                        </div>

                        <button
                            type="button"
                            className="primary-button"
                            onClick={handlePictureUpload}
                            disabled={!selectedPicture || loading}
                        >
                            {loading ? 'Uploading...' : 'Upload Picture'}
                        </button>
                    </div>

                    {error && <p className="form-error">{error}</p>}
                    {success && <p className="form-success">{success}</p>}
                </section>

                {/* Account Information */}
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

                {/* My Reports Section */}
                <section className="my-reports-section">
                    <div className="my-reports-heading">
                        <div>
                            <h2>My Reports</h2>
                            <p>Reports you have submitted to the community.</p>
                        </div>

                        <Link
                            to="/report-problem"
                            className="primary-button"
                        >
                            + New Report
                        </Link>
                    </div>

                    {reportsLoading ? (
                        <p>Loading your reports...</p>
                    ) : reportsError ? (
                        <p className="form-error">{reportsError}</p>
                    ) : myReports.length === 0 ? (
                        <div className="my-reports-empty">
                            <h3>No reports yet</h3>
                            <p>
                                You have not submitted any reports.
                                Start by reporting a problem in your community.
                            </p>

                            <Link
                                to="/report-problem"
                                className="primary-button"
                            >
                                Report a Problem
                            </Link>
                        </div>
                    ) : (
                        <>
                            <p className="my-reports-count">
                                You have submitted {myReports.length} report(s).
                            </p>

                            <div className="my-reports-table-wrapper">
                                <table className="my-reports-table">
                                    <thead>
                                        <tr>
                                            <th>Report</th>
                                            <th>Category</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {myReports.map((report) => (
                                            <tr key={report.id}>
                                                <td>
                                                    <strong>{report.title}</strong>
                                                </td>

                                                <td>
                                                    {report.category_name || 'N/A'}
                                                </td>

                                                <td>
                                                    <span className={`my-report-status status-${(report.status || 'pending').toLowerCase().replace(/\s+/g, '-')}`}>
                                                        {report.status || 'Pending'}
                                                    </span>
                                                </td>

                                                <td>
                                                    {report.created_at
                                                        ? new Date(report.created_at).toLocaleDateString()
                                                        : 'N/A'}
                                                </td>

                                                <td>
                                                    <div className="my-report-actions">
                                                        <Link to={`/reports/${report.id}`}>
                                                            View
                                                        </Link>

                                                        <Link to={`/reports/${report.id}`}>
                                                            Edit
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteReport(report.id)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </section>

                {/* Dashboard Welcome Card */}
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

                        <Link
                            to="/explore-reports"
                            className="explore-dashboard-button"
                        >
                            Explore Reports
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Dashboard;
