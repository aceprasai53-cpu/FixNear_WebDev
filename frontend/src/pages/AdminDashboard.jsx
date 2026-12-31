
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    getAllUsers,
    createCategory,
    updateCategory,
    deleteCategory,
    createResolution,
    updateResolution,
    deleteResolution
} from '../api/admin';
import { getCategories } from '../api/reports';
import { getReports, deleteReport } from '../api/reports';

function AdminDashboard() {
    const [user] = useState(() =>
        JSON.parse(localStorage.getItem('user') || '{}')
    );

    const [reports, setReports] = useState([]);
    const [users, setUsers] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [categoryName, setCategoryName] = useState('');
    const [categoryDescription, setCategoryDescription] = useState('');
    const [editingCategory, setEditingCategory] = useState(null);

    const [resolutionReportId, setResolutionReportId] = useState('');
    const [resolutionStatus, setResolutionStatus] = useState('in_progress');
    const [resolutionNote, setResolutionNote] = useState('');
    const [proofPhoto, setProofPhoto] = useState(null);

    const [editingResolution, setEditingResolution] = useState(null);
    const [resolutionId, setResolutionId] = useState('');
    const [resolutionList, setResolutionList] = useState([]);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError('');

            const [reportData, userData, categoryData] = await Promise.all([
                getReports(),
                getAllUsers(),
                getCategories()
            ]);

            setReports(reportData || []);
            setUsers(userData || []);
            setCategories(categoryData || []);
        } catch (err) {
            setError(err.message || 'Failed to load admin dashboard.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user.role !== 'admin') {
            window.location.href = '/dashboard';
            return;
        }

        loadDashboard();
    }, []);

    const pendingCount = reports.filter(
        (report) => report.status === 'pending'
    ).length;

    const progressCount = reports.filter(
        (report) => report.status === 'in_progress'
    ).length;

    const resolvedCount = reports.filter(
        (report) => report.status === 'resolved'
    ).length;

    const handleReportDelete = async (reportId) => {
        if (!window.confirm('Are you sure you want to delete this report?')) {
            return;
        }

        try {
            await deleteReport(reportId);
            setReports((previous) =>
                previous.filter((report) => report.id !== reportId)
            );
            setSuccess('Report deleted successfully.');
            setError('');
        } catch (err) {
            setError(err.message || 'Failed to delete report.');
        }
    };

    const resetCategoryForm = () => {
        setCategoryName('');
        setCategoryDescription('');
        setEditingCategory(null);
    };

    const handleCategorySubmit = async (event) => {
        event.preventDefault();

        try {
            if (editingCategory) {
                await updateCategory(
                    editingCategory.id,
                    categoryName,
                    categoryDescription
                );
                setSuccess('Category updated successfully.');
            } else {
                await createCategory(categoryName, categoryDescription);
                setSuccess('Category created successfully.');
            }

            resetCategoryForm();
            setError('');
            const updatedCategories = await getCategories();
            setCategories(updatedCategories || []);
        } catch (err) {
            setError(err.message || 'Category operation failed.');
        }
    };

    const handleCategoryEdit = (category) => {
        setEditingCategory(category);
        setCategoryName(category.name);
        setCategoryDescription(category.description || '');
    };

    const handleCategoryDelete = async (categoryId) => {
        if (!window.confirm('Are you sure you want to delete this category?')) {
            return;
        }

        try {
            await deleteCategory(categoryId);
            setCategories((previous) =>
                previous.filter((category) => category.id !== categoryId)
            );
            setSuccess('Category deleted successfully.');
            setError('');
        } catch (err) {
            setError(err.message || 'Failed to delete category.');
        }
    };

    const loadResolutions = async (reportId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(
                `http://localhost:5000/api/resolutions/report/${reportId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to load updates.');
            }

            setResolutionList(result.data || []);
        } catch (err) {
            setError(err.message || 'Failed to load resolution updates.');
        }
    };

    const handleResolutionSubmit = async (event) => {
        event.preventDefault();

        try {
            const resolutionData = {
                report_id: resolutionReportId,
                status: resolutionStatus,
                update_note: resolutionNote,
                proof_photo: proofPhoto
            };

            if (editingResolution) {
                await updateResolution(editingResolution, resolutionData);
                setSuccess('Resolution update edited successfully.');
            } else {
                await createResolution(resolutionData);
                setSuccess('Resolution update added successfully.');
            }

            setEditingResolution(null);
            setResolutionId('');
            setResolutionNote('');
            setProofPhoto(null);
            setError('');

            await loadResolutions(resolutionReportId);
            await loadDashboard();
        } catch (err) {
            setError(err.message || 'Resolution operation failed.');
        }
    };

    const handleResolutionEdit = (resolution) => {
        setEditingResolution(resolution.id);
        setResolutionId(resolution.id);
        setResolutionReportId(resolution.report_id);
        setResolutionStatus(resolution.status);
        setResolutionNote(resolution.update_note);
        setProofPhoto(null);
    };

    const handleResolutionDelete = async (id) => {
        if (!window.confirm('Delete this resolution update?')) {
            return;
        }

        try {
            await deleteResolution(id);
            setSuccess('Resolution update deleted successfully.');
            setError('');
            await loadResolutions(resolutionReportId);
        } catch (err) {
            setError(err.message || 'Failed to delete resolution update.');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    if (user.role !== 'admin') {
        return null;
    }

    return (
        <div className="admin-dashboard-page">
            <header className="admin-dashboard-header">
                <Link to="/" className="auth-brand">FixNear</Link>

                <div className="admin-header-actions">
                    <span>Administrator</span>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </header>

            <main className="admin-dashboard-content">
                <p className="section-tag">ADMINISTRATION</p>
                <h1>Admin Dashboard</h1>
                <p className="admin-dashboard-description">
                    Manage community reports, users, categories and resolution updates.
                </p>

                {error && <p className="form-error">{error}</p>}
                {success && <p className="form-success">{success}</p>}

                {loading ? (
                    <p>Loading admin dashboard...</p>
                ) : (
                    <>
                        <section className="admin-stats-grid">
                            <div className="admin-stat-card">
                                <span>Total Reports</span>
                                <h2>{reports.length}</h2>
                            </div>
                            <div className="admin-stat-card">
                                <span>Pending</span>
                                <h2>{pendingCount}</h2>
                            </div>
                            <div className="admin-stat-card">
                                <span>In Progress</span>
                                <h2>{progressCount}</h2>
                            </div>
                            <div className="admin-stat-card">
                                <span>Resolved</span>
                                <h2>{resolvedCount}</h2>
                            </div>
                            <div className="admin-stat-card">
                                <span>Registered Users</span>
                                <h2>{users.length}</h2>
                            </div>
                        </section>

                        <section className="admin-section">
                            <div className="admin-section-heading">
                                <h2>Manage Reports</h2>
                                <p>Review reports submitted by the community.</p>
                            </div>

                            <div className="admin-table-wrapper">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Report</th>
                                            <th>Category</th>
                                            <th>Submitted By</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reports.map((report) => (
                                            <tr key={report.id}>
                                                <td>{report.title}</td>
                                                <td>{report.category_name || 'N/A'}</td>
                                                <td>{report.user_name || report.full_name || 'User'}</td>
                                                <td>{report.status}</td>
                                                <td>
                                                    <div className="admin-actions">
                                                        <Link to={`/reports/${report.id}`}>View</Link>
                                                        <button onClick={() => handleReportDelete(report.id)}>
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section className="admin-section">
                            <div className="admin-section-heading">
                                <h2>Manage Categories</h2>
                                <p>Add, edit or remove report categories.</p>
                            </div>

                            <form className="admin-form" onSubmit={handleCategorySubmit}>
                                <input
                                    type="text"
                                    placeholder="Category name"
                                    value={categoryName}
                                    onChange={(event) => setCategoryName(event.target.value)}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Category description"
                                    value={categoryDescription}
                                    onChange={(event) => setCategoryDescription(event.target.value)}
                                />
                                <button type="submit">
                                    {editingCategory ? 'Update Category' : 'Add Category'}
                                </button>
                                {editingCategory && (
                                    <button type="button" onClick={resetCategoryForm}>
                                        Cancel
                                    </button>
                                )}
                            </form>

                            <div className="admin-table-wrapper">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Category</th>
                                            <th>Description</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {categories.map((category) => (
                                            <tr key={category.id}>
                                                <td>{category.name}</td>
                                                <td>{category.description || '—'}</td>
                                                <td>
                                                    <div className="admin-actions">
                                                        <button onClick={() => handleCategoryEdit(category)}>
                                                            Edit
                                                        </button>
                                                        <button onClick={() => handleCategoryDelete(category.id)}>
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section className="admin-section">
                            <div className="admin-section-heading">
                                <h2>Manage Resolution Updates</h2>
                                <p>Post progress notes and proof photos for reports.</p>
                            </div>

                            <form className="admin-form admin-resolution-form" onSubmit={handleResolutionSubmit}>
                                <select
                                    value={resolutionReportId}
                                    onChange={(event) => {
                                        setResolutionReportId(event.target.value);
                                        setEditingResolution(null);
                                        setResolutionNote('');
                                        setProofPhoto(null);
                                        loadResolutions(event.target.value);
                                    }}
                                    required
                                >
                                    <option value="">Select a report</option>
                                    {reports.map((report) => (
                                        <option key={report.id} value={report.id}>
                                            #{report.id} - {report.title}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    value={resolutionStatus}
                                    onChange={(event) => setResolutionStatus(event.target.value)}
                                    required
                                >
                                    <option value="pending">Pending</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="resolved">Resolved</option>
                                </select>

                                <textarea
                                    placeholder="Write a resolution update..."
                                    value={resolutionNote}
                                    onChange={(event) => setResolutionNote(event.target.value)}
                                    required
                                />

                                <label className="admin-file-label">
                                    Optional proof photo (JPG/PNG, max 10 MB)
                                    <input
                                        type="file"
                                        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                                        onChange={(event) => setProofPhoto(event.target.files[0] || null)}
                                    />
                                </label>

                                <button type="submit">
                                    {editingResolution ? 'Update Resolution' : 'Add Resolution Update'}
                                </button>
                            </form>

                            {resolutionList.length > 0 && (
                                <div className="admin-table-wrapper">
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>Status</th>
                                                <th>Update Note</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {resolutionList.map((resolution) => (
                                                <tr key={resolution.id}>
                                                    <td>{resolution.status}</td>
                                                    <td>{resolution.update_note}</td>
                                                    <td>
                                                        <div className="admin-actions">
                                                            <button onClick={() => handleResolutionEdit(resolution)}>
                                                                Edit
                                                            </button>
                                                            <button onClick={() => handleResolutionDelete(resolution.id)}>
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        <section className="admin-section">
                            <div className="admin-section-heading">
                                <h2>Manage Users</h2>
                                <p>View registered FixNear accounts and their roles.</p>
                            </div>

                            <div className="admin-table-wrapper">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Joined</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((registeredUser) => (
                                            <tr key={registeredUser.id}>
                                                <td>{registeredUser.full_name}</td>
                                                <td>{registeredUser.email}</td>
                                                <td>{registeredUser.role}</td>
                                                <td>
                                                    {registeredUser.created_at
                                                        ? new Date(registeredUser.created_at).toLocaleDateString()
                                                        : 'N/A'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <div className="admin-footer-actions">
                            <Link to="/explore-reports">Explore Public Reports</Link>
                            <Link to="/change-password">Change Password</Link>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}

export default AdminDashboard;
