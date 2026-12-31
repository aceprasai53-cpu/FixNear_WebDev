
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { updateProfilePicture } from '../api/auth';
import { getReports, deleteReport } from '../api/reports';

const API_BASE_URL = 'http://localhost:5000';

function Dashboard() {
    const navigate = useNavigate();

    const [user, setUser] = useState(() =>
        JSON.parse(localStorage.getItem('user') || '{}')
    );

    const [myReports, setMyReports] = useState([]);
    const [reportsLoading, setReportsLoading] = useState(true);
    const [reportsError, setReportsError] = useState('');

    const [selectedPicture, setSelectedPicture] = useState(null);
    const [uploadError, setUploadError] = useState('');
    const [uploadSuccess, setUploadSuccess] = useState('');
    const [uploading, setUploading] = useState(false);

    const [search, setSearch] = useState('');

    const profilePictureUrl = user.profile_picture
        ? `${API_BASE_URL}/${user.profile_picture}`
        : null;

    const loadMyReports = async () => {
        try {
            setReportsLoading(true);
            setReportsError('');

            const reports = await getReports();

            const userReports = reports.filter(
                report => Number(report.user_id) === Number(user.id)
            );

            setMyReports(userReports);
        } catch (error) {
            setReportsError(
                error.message || 'Failed to load your reports.'
            );
        } finally {
            setReportsLoading(false);
        }
    };

    useEffect(() => {
        loadMyReports();
    }, []);

    const statistics = useMemo(() => ({
        total: myReports.length,
        pending: myReports.filter(
            report => report.status?.toLowerCase() === 'pending'
        ).length,
        progress: myReports.filter(
            report => report.status?.toLowerCase() === 'in_progress'
        ).length,
        resolved: myReports.filter(
            report => report.status?.toLowerCase() === 'resolved'
        ).length
    }), [myReports]);

    const filteredReports = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return myReports;

        return myReports.filter(report =>
            [
                report.title,
                report.category_name,
                report.address,
                report.status
            ].some(value =>
                String(value || '').toLowerCase().includes(keyword)
            )
        );
    }, [myReports, search]);

    const handlePictureChange = event => {
        const file = event.target.files[0];

        setUploadError('');
        setUploadSuccess('');

        if (!file) {
            setSelectedPicture(null);
            return;
        }

        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            setUploadError('Only JPG, JPEG and PNG images are allowed.');
            event.target.value = '';
            setSelectedPicture(null);
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setUploadError('Image size must not exceed 10 MB.');
            event.target.value = '';
            setSelectedPicture(null);
            return;
        }

        setSelectedPicture(file);
    };

    const handlePictureUpload = async () => {
        if (!selectedPicture) {
            setUploadError('Please select an image first.');
            return;
        }

        try {
            setUploading(true);
            setUploadError('');
            setUploadSuccess('');

            const result = await updateProfilePicture(selectedPicture);

            const updatedUser = {
                ...user,
                ...result.data
            };

            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
            setSelectedPicture(null);

            const input = document.getElementById('profile-picture-input');
            if (input) input.value = '';

            setUploadSuccess('Profile picture updated successfully.');
        } catch (error) {
            setUploadError(
                error.message || 'Profile picture upload failed.'
            );
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteReport = async reportId => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this report? This action cannot be undone.'
        );

        if (!confirmed) return;

        try {
            await deleteReport(reportId);

            setMyReports(previous =>
                previous.filter(report => report.id !== reportId)
            );
        } catch (error) {
            window.alert(error.message || 'Failed to delete report.');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getStatusClass = status => {
        switch (status?.toLowerCase()) {
            case 'resolved':
                return 'dashboard-status-resolved';
            case 'in_progress':
                return 'dashboard-status-progress';
            default:
                return 'dashboard-status-pending';
        }
    };

    const getStatusLabel = status => {
        switch (status?.toLowerCase()) {
            case 'in_progress':
                return 'In Progress';
            case 'resolved':
                return 'Resolved';
            case 'pending':
                return 'Pending';
            default:
                return status || 'Pending';
        }
    };

    const formatDate = date => {
        if (!date) return 'N/A';

        const parsedDate = new Date(date);

        return Number.isNaN(parsedDate.getTime())
            ? 'N/A'
            : parsedDate.toLocaleDateString('en-GB');
    };

    return (
        <div className="dashboard-page redesigned-dashboard">

            {/* TOP NAVIGATION */}
            <header className="dashboard-header redesigned-dashboard-header">
                <Link to="/" className="auth-brand">
                    FixNear
                </Link>

                <nav className="dashboard-navigation">
                    <Link to="/">Home</Link>
                    <Link to="/report-problem">Report a Problem</Link>
                    <Link to="/explore-reports">Explore Reports</Link>
                    <Link
                        to="/dashboard"
                        className="dashboard-active-link"
                    >
                        My Dashboard
                    </Link>
                </nav>

                <div className="dashboard-header-actions">
                    <Link
                        to="/report-problem"
                        className="primary-button"
                    >
                        + Report Issue
                    </Link>
                </div>
            </header>

            <main className="dashboard-content redesigned-dashboard-content">

                {/* PAGE INTRODUCTION */}
                <section className="dashboard-introduction">
                    <div>
                        <p className="section-tag">MY FIXNEAR</p>
                        <h1>
                            Welcome back, {user.full_name || 'User'}.
                        </h1>
                        <p className="dashboard-description">
                            Here's the latest activity across your community reports.
                        </p>
                    </div>

                    <Link
                        to="/report-problem"
                        className="primary-button"
                    >
                        + Create New Report
                    </Link>
                </section>

                {/* DASHBOARD LAYOUT */}
                <div className="dashboard-main-layout">

                    {/* PROFILE SIDEBAR */}
                    <aside className="dashboard-sidebar">

                        <div className="dashboard-sidebar-profile">

                            <div className="dashboard-avatar-wrapper">
                                <div className="dashboard-profile-image">
                                    {profilePictureUrl ? (
                                        <img
                                            src={profilePictureUrl}
                                            alt="Profile"
                                            onError={event => {
                                                event.currentTarget.style.display = 'none';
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
                            </div>

                            <h2>{user.full_name || 'User'}</h2>
                            <p>{user.email || 'Email unavailable'}</p>

                            <span className="dashboard-role">
                                {user.role || 'user'}
                            </span>
                        </div>

                        <div className="dashboard-sidebar-divider" />

                        <nav className="dashboard-sidebar-menu">
                            <a
                                href="#my-reports"
                                className="dashboard-sidebar-item active"
                            >
                                <span>▦</span>
                                My Reports
                            </a>

                            <a
                                href="#profile-settings"
                                className="dashboard-sidebar-item"
                            >
                                <span>◎</span>
                                Account Settings
                            </a>

                            <Link
                                to="/change-password"
                                className="dashboard-sidebar-item"
                            >
                                <span>⚙</span>
                                Change Password
                            </Link>

                            <button
                                type="button"
                                className="dashboard-sidebar-item dashboard-signout"
                                onClick={handleLogout}
                            >
                                <span>↪</span>
                                Sign Out
                            </button>
                        </nav>

                        {/* PROFILE PICTURE UPLOAD */}
                        <div
                            className="dashboard-profile-upload"
                            id="profile-settings"
                        >
                            <h3>Profile Picture</h3>
                            <p>Update your account photo.</p>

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

                            <button
                                type="button"
                                className="primary-button dashboard-upload-button"
                                onClick={handlePictureUpload}
                                disabled={!selectedPicture || uploading}
                            >
                                {uploading ? 'Uploading...' : 'Upload Picture'}
                            </button>

                            {uploadError && (
                                <p className="form-error">{uploadError}</p>
                            )}

                            {uploadSuccess && (
                                <p className="form-success">{uploadSuccess}</p>
                            )}

                            <p className="dashboard-upload-note">
                                JPG or PNG · Maximum 10 MB
                            </p>
                        </div>

                    </aside>

                    {/* MAIN DASHBOARD AREA */}
                    <div className="dashboard-main-panel">

                        {/* STATISTICS */}
                        <section className="dashboard-statistics">

                            <div className="dashboard-stat-card">
                                <div className="dashboard-stat-icon">▥</div>
                                <div>
                                    <h2>{statistics.total}</h2>
                                    <p>Total Reports</p>
                                </div>
                            </div>

                            <div className="dashboard-stat-card">
                                <div className="dashboard-stat-icon pending">◷</div>
                                <div>
                                    <h2>{statistics.pending}</h2>
                                    <p>Pending</p>
                                </div>
                            </div>

                            <div className="dashboard-stat-card">
                                <div className="dashboard-stat-icon progress">⚙</div>
                                <div>
                                    <h2>{statistics.progress}</h2>
                                    <p>In Progress</p>
                                </div>
                            </div>

                            <div className="dashboard-stat-card">
                                <div className="dashboard-stat-icon resolved">✓</div>
                                <div>
                                    <h2>{statistics.resolved}</h2>
                                    <p>Resolved</p>
                                </div>
                            </div>

                        </section>

                        {/* MY REPORTS */}
                        <section
                            className="my-reports-section redesigned-my-reports"
                            id="my-reports"
                        >

                            <div className="my-reports-heading">
                                <div>
                                    <h2>My Reports</h2>
                                    <p>
                                        Manage and track issues you've submitted.
                                    </p>
                                </div>

                                <input
                                    type="search"
                                    className="dashboard-report-search"
                                    placeholder="Search reports..."
                                    value={search}
                                    onChange={event => setSearch(event.target.value)}
                                />
                            </div>

                            {reportsLoading ? (
                                <p className="dashboard-table-message">
                                    Loading your reports...
                                </p>
                            ) : reportsError ? (
                                <p className="form-error dashboard-table-message">
                                    {reportsError}
                                </p>
                            ) : myReports.length === 0 ? (
                                <div className="my-reports-empty">
                                    <h3>No reports yet</h3>
                                    <p>
                                        You have not submitted any community reports.
                                    </p>
                                    <Link
                                        to="/report-problem"
                                        className="primary-button"
                                    >
                                        Report a Problem
                                    </Link>
                                </div>
                            ) : filteredReports.length === 0 ? (
                                <div className="my-reports-empty">
                                    <h3>No matching reports</h3>
                                    <p>Try another search term.</p>
                                </div>
                            ) : (
                                <>
                                    <p className="my-reports-count">
                                        You have submitted {myReports.length} report(s).
                                    </p>

                                    <div className="my-reports-table-wrapper">
                                        <table className="my-reports-table redesigned-reports-table">
                                            <thead>
                                                <tr>
                                                    <th>Report</th>
                                                    <th>Category</th>
                                                    <th>Date</th>
                                                    <th>Status</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {filteredReports.map(report => (
                                                    <tr key={report.id}>
                                                        <td>
                                                            <strong>{report.title}</strong>
                                                            <small>{report.address}</small>
                                                        </td>

                                                        <td>
                                                            {report.category_name || 'N/A'}
                                                        </td>

                                                        <td>
                                                            {formatDate(
                                                                report.reported_date ||
                                                                report.created_at
                                                            )}
                                                        </td>

                                                        <td>
                                                            <span
                                                                className={`my-report-status ${getStatusClass(report.status)}`}
                                                            >
                                                                {getStatusLabel(report.status)}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <div className="my-report-actions">
                                                                <Link
                                                                    to={`/reports/${report.id}`}
                                                                    title="View report"
                                                                >
                                                                    View
                                                                </Link>

                                                                <Link
                                                                    to={`/reports/${report.id}`}
                                                                    title="Edit report"
                                                                >
                                                                    Edit
                                                                </Link>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleDeleteReport(report.id)
                                                                    }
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

                        
                    </div>
                </div>

            </main>
        </div>
    );
}

export default Dashboard;
