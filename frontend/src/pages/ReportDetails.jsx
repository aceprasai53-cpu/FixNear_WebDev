
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import {
    getReports,
    getCategories,
    updateReport,
    deleteReport
} from '../api/reports';

import {
    getReportComments,
    addReportComment,
    updateReportComment,
    deleteReportComment,
    getReportResolutionUpdates
} from '../api/reportDetails';

const API_URL = 'http://localhost:5000';

function getCurrentUserId() {
    try {
        const storedUser = localStorage.getItem('user');

        if (storedUser) {
            const user = JSON.parse(storedUser);
            const id = user.id || user.user_id;

            if (id) return Number(id);
        }

        const token = localStorage.getItem('token');

        if (token) {
            const payload = token.split('.')[1];
            const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
            const decoded = JSON.parse(atob(normalized));

            return Number(decoded.id || decoded.user_id || decoded.userId) || null;
        }

        return null;
    } catch {
        return null;
    }
}

function formatDate(value) {
    if (!value) return 'Date unavailable';

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? 'Date unavailable'
        : date.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
}

function formatDateTime(value) {
    if (!value) return 'Date unavailable';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return 'Date unavailable';

    return `${formatDate(value)} · ${date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    })}`;
}

function getInitials(name) {
    if (!name) return 'U';

    return name.split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0].toUpperCase())
        .join('');
}

const statusLabels = {
    pending: 'Pending',
    in_progress: 'In Progress',
    resolved: 'Resolved'
};

function getStatusLabel(status) {
    return statusLabels[status] || status || 'Unknown';
}

function getStatusClass(status) {
    switch (status) {
        case 'in_progress':
            return 'detail-status-progress';
        case 'resolved':
            return 'detail-status-resolved';
        default:
            return 'detail-status-pending';
    }
}

function ReportDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const currentUserId = getCurrentUserId();

    const [report, setReport] = useState(null);
    const [categories, setCategories] = useState([]);
    const [comments, setComments] = useState([]);
    const [resolutionUpdates, setResolutionUpdates] = useState([]);

    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);

    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [actionError, setActionError] = useState('');

    const [editForm, setEditForm] = useState({
        category_id: '',
        title: '',
        address: '',
        description: '',
        reported_date: '',
        latitude: '',
        longitude: ''
    });

    const [commentText, setCommentText] = useState('');
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editingCommentText, setEditingCommentText] = useState('');
    const [submittingComment, setSubmittingComment] = useState(false);
    const [commentError, setCommentError] = useState('');

    const loadComments = useCallback(async () => {
        const data = await getReportComments(id);
        setComments(data || []);
    }, [id]);

    const loadReportDetails = useCallback(async () => {
        setLoading(true);
        setActionError('');

        try {
            const [reports, resolutionData, categoryData] =
                await Promise.all([
                    getReports(),
                    getReportResolutionUpdates(id),
                    getCategories()
                ]);

            const selectedReport = reports.find(
                item => String(item.id) === String(id)
            );

            if (!selectedReport) {
                setReport(null);
                throw new Error('Report not found.');
            }

            setReport(selectedReport);
            setCategories(categoryData || []);
            setResolutionUpdates(resolutionData || []);

            setEditForm({
                category_id: String(selectedReport.category_id),
                title: selectedReport.title || '',
                address: selectedReport.address || '',
                description: selectedReport.description || '',
                reported_date: String(
                    selectedReport.reported_date || selectedReport.created_at || ''
                ).slice(0, 10),
                latitude: selectedReport.latitude ?? '',
                longitude: selectedReport.longitude ?? ''
            });

            try {
                await loadComments();
                setCommentError('');
            } catch (err) {
                setCommentError(err.message);
            }

        } catch (err) {
            setActionError(err.message || 'Unable to load report.');
        } finally {
            setLoading(false);
        }
    }, [id, loadComments]);

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            navigate('/login');
            return;
        }

        loadReportDetails();
    }, [navigate, loadReportDetails]);

    const isOwner = report &&
        currentUserId !== null &&
        Number(report.user_id) === currentUserId;

    const handleEditChange = (event) => {
        const { name, value } = event.target;

        setEditForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleStartEdit = () => {
        setActionError('');
        setIsEditing(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSaveEdit = async (event) => {
        event.preventDefault();

        if (
            !editForm.title.trim() ||
            !editForm.address.trim() ||
            !editForm.description.trim() ||
            !editForm.category_id
        ) {
            setActionError('Please complete all required fields.');
            return;
        }

        try {
            setSaving(true);
            setActionError('');

            await updateReport(id, {
                ...editForm,
                category_id: Number(editForm.category_id),
                latitude: editForm.latitude === ''
                    ? null
                    : Number(editForm.latitude),
                longitude: editForm.longitude === ''
                    ? null
                    : Number(editForm.longitude)
            });

            setIsEditing(false);
            await loadReportDetails();

        } catch (err) {
            setActionError(err.message || 'Failed to update report.');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteReport = async () => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this report? This action cannot be undone.'
        );

        if (!confirmed) return;

        try {
            setDeleting(true);
            setActionError('');

            await deleteReport(id);

            navigate('/explore-reports', { replace: true });

        } catch (err) {
            setActionError(err.message || 'Failed to delete report.');
            setDeleting(false);
        }
    };

    const handlePostComment = async (event) => {
        event.preventDefault();

        if (!commentText.trim()) {
            setCommentError('Please enter a comment.');
            return;
        }

        try {
            setSubmittingComment(true);
            setCommentError('');

            await addReportComment(id, commentText.trim());

            setCommentText('');
            await loadComments();

        } catch (err) {
            setCommentError(err.message);
        } finally {
            setSubmittingComment(false);
        }
    };

    const handleUpdateComment = async (commentId) => {
        if (!editingCommentText.trim()) {
            setCommentError('Comment cannot be empty.');
            return;
        }

        try {
            await updateReportComment(commentId, editingCommentText.trim());

            setEditingCommentId(null);
            setEditingCommentText('');

            await loadComments();

        } catch (err) {
            setCommentError(err.message);
        }
    };

    const handleDeleteComment = async (commentId) => {
        if (!window.confirm('Delete this comment?')) return;

        try {
            await deleteReportComment(commentId);
            await loadComments();
        } catch (err) {
            setCommentError(err.message);
        }
    };

    if (loading) {
        return (
            <div className="report-detail-loading">
                Loading report details...
            </div>
        );
    }

    if (!report) {
        return (
            <div className="report-detail-loading">
                <h2>Unable to open report</h2>
                <p>{actionError || 'Report not found.'}</p>
                <Link to="/explore-reports">Back to reports</Link>
            </div>
        );
    }

    const photo = report.attachments?.[0];

    const sortedUpdates = [...resolutionUpdates].sort(
        (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );

    const latestUpdate = resolutionUpdates.length
        ? [...resolutionUpdates].sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
        )[0]
        : null;

    return (
        <div className="report-detail-page">

            <header className="detail-site-header">
                <div className="detail-header-inner">

                    <Link to="/" className="detail-brand">
                        FixNear<span>.</span>
                    </Link>

                    <nav className="detail-navigation">
                        <Link to="/dashboard">Dashboard</Link>
                        <Link
                            to="/explore-reports"
                            className="detail-active-nav"
                        >
                            Explore Reports
                        </Link>
                    </nav>

                    <Link
                        to="/report-problem"
                        className="detail-report-button"
                    >
                        Report an Issue
                    </Link>

                </div>
            </header>

            <main className="detail-content">

                <Link
                    to="/explore-reports"
                    className="detail-back-link"
                >
                    ← Back to reports
                </Link>

                <section className="detail-heading">

                    <div className="detail-heading-top">
                        <div className="detail-badges">

                            <span className="detail-category-badge">
                                {report.category_name}
                            </span>

                            <span className={`detail-status-badge ${getStatusClass(report.status)}`}>
                                {getStatusLabel(report.status)}
                            </span>

                        </div>
                    </div>

                    <h1>{report.title}</h1>

                    <div className="detail-heading-bottom">
                        <p>
                            Report <strong>#{report.id}</strong>
                            {' '} · Submitted {formatDate(
                                report.reported_date || report.created_at
                            )}
                        </p>
                    </div>

                    {isOwner && (
                        <div className="detail-report-actions">

                            <button
                                type="button"
                                className="detail-edit-report-button"
                                onClick={handleStartEdit}
                            >
                                Edit Report
                            </button>

                            <button
                                type="button"
                                className="detail-delete-report-button"
                                onClick={handleDeleteReport}
                                disabled={deleting}
                            >
                                {deleting ? 'Deleting...' : 'Delete'}
                            </button>

                        </div>
                    )}

                </section>

                {actionError && (
                    <div className="detail-action-error">
                        {actionError}
                    </div>
                )}

                {/* EDIT REPORT FORM */}

                {isEditing && (

                    <section className="detail-card detail-edit-panel">

                        <h2>Edit Report</h2>

                        <form onSubmit={handleSaveEdit}>

                            <label>Report Title *</label>

                            <input
                                type="text"
                                name="title"
                                value={editForm.title}
                                onChange={handleEditChange}
                                minLength={8}
                                maxLength={200}
                                required
                            />

                            <label>Category *</label>

                            <select
                                name="category_id"
                                value={editForm.category_id}
                                onChange={handleEditChange}
                                required
                            >
                                <option value="">Select category</option>

                                {categories.map(category => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>

                            <label>Address *</label>

                            <input
                                type="text"
                                name="address"
                                value={editForm.address}
                                onChange={handleEditChange}
                                maxLength={255}
                                required
                            />

                            <label>Reported Date</label>

                            <input
                                type="date"
                                name="reported_date"
                                value={editForm.reported_date}
                                onChange={handleEditChange}
                            />

                            <label>Description *</label>

                            <textarea
                                name="description"
                                value={editForm.description}
                                onChange={handleEditChange}
                                rows={5}
                                required
                            />

                            <div className="detail-edit-coordinate-grid">

                                <div>
                                    <label>Latitude</label>
                                    <input
                                        type="number"
                                        step="any"
                                        name="latitude"
                                        value={editForm.latitude}
                                        onChange={handleEditChange}
                                    />
                                </div>

                                <div>
                                    <label>Longitude</label>
                                    <input
                                        type="number"
                                        step="any"
                                        name="longitude"
                                        value={editForm.longitude}
                                        onChange={handleEditChange}
                                    />
                                </div>

                            </div>

                            <div className="detail-edit-form-actions">

                                <button
                                    type="button"
                                    className="detail-cancel-edit-button"
                                    onClick={() => {
                                        setIsEditing(false);
                                        setActionError('');
                                    }}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="detail-save-edit-button"
                                    disabled={saving}
                                >
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>

                            </div>

                        </form>

                    </section>
                )}

                <div className="detail-grid">

                    <div className="detail-left-column">

                        <div className="detail-photo-container">
                            {photo?.file_path ? (
                                <img
                                    src={`${API_URL}/${photo.file_path}`}
                                    alt={report.title}
                                    className="detail-main-photo"
                                />
                            ) : (
                                <div className="detail-photo-placeholder">
                                    No report photograph available
                                </div>
                            )}
                        </div>

                        <section className="detail-card">

                            <h2>Report details</h2>

                            <div className="detail-information-grid">

                                <div className="detail-information-item">
                                    <span className="detail-information-label">
                                        LOCATION
                                    </span>
                                    <strong>
                                        {report.address || 'Not provided'}
                                    </strong>
                                </div>

                                <div className="detail-information-item">
                                    <span className="detail-information-label">
                                        CATEGORY
                                    </span>
                                    <strong>{report.category_name}</strong>
                                </div>

                            </div>

                            <div className="detail-description-section">
                                <h3>Description</h3>
                                <p>{report.description}</p>
                            </div>

                            {report.latitude != null &&
                                report.longitude != null && (
                                    <a
                                        className="detail-location-link"
                                        href={`https://www.openstreetmap.org/?mlat=${report.latitude}&mlon=${report.longitude}#map=16/${report.latitude}/${report.longitude}`}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        View location on map →
                                    </a>
                                )}

                        </section>

                        {/* COMMUNITY DISCUSSION */}

                        <section className="detail-card detail-discussion-card">

                            <div className="detail-discussion-heading">
                                <div>
                                    <h2>Community discussion</h2>
                                    <span>
                                        {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                                    </span>
                                </div>
                            </div>

                            <form onSubmit={handlePostComment}>

                                <textarea
                                    className="detail-comment-input"
                                    placeholder="Share your thoughts or provide additional information..."
                                    value={commentText}
                                    onChange={e => setCommentText(e.target.value)}
                                    rows={3}
                                    maxLength={1000}
                                />

                                <div className="detail-comment-actions">
                                    <span>{commentText.length}/1000</span>

                                    <button
                                        type="submit"
                                        className="detail-post-button"
                                        disabled={submittingComment}
                                    >
                                        {submittingComment ? 'Posting...' : 'Post Comment'}
                                    </button>
                                </div>

                            </form>

                            {commentError && (
                                <p className="detail-inline-error">
                                    {commentError}
                                </p>
                            )}

                            <div className="detail-comments-list">

                                {comments.length === 0 && (
                                    <div className="detail-empty-comments">
                                        No comments yet. Be the first to join the discussion.
                                    </div>
                                )}

                                {comments.map(comment => {

                                    const isCommentOwner =
                                        currentUserId !== null &&
                                        Number(comment.user_id) === currentUserId;

                                    return (
                                        <article
                                            className="detail-comment"
                                            key={comment.id}
                                        >

                                            <div className="detail-comment-avatar">
                                                {getInitials(comment.user_name)}
                                            </div>

                                            <div className="detail-comment-content">

                                                <div className="detail-comment-top">

                                                    <div>
                                                        <strong>
                                                            {comment.user_name || 'Community member'}
                                                        </strong>

                                                        <span>
                                                            {formatDateTime(comment.created_at)}
                                                        </span>
                                                    </div>

                                                    {isCommentOwner && (
                                                        <div className="detail-comment-controls">

                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setEditingCommentId(comment.id);
                                                                    setEditingCommentText(comment.comment_text);
                                                                    setCommentError('');
                                                                }}
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDeleteComment(comment.id)
                                                                }
                                                            >
                                                                Delete
                                                            </button>

                                                        </div>
                                                    )}

                                                </div>

                                                {editingCommentId === comment.id ? (

                                                    <div className="detail-edit-comment">

                                                        <textarea
                                                            value={editingCommentText}
                                                            onChange={e => setEditingCommentText(e.target.value)}
                                                            rows={3}
                                                        />

                                                        <div className="detail-edit-actions">

                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setEditingCommentId(null);
                                                                    setEditingCommentText('');
                                                                }}
                                                            >
                                                                Cancel
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => handleUpdateComment(comment.id)}
                                                            >
                                                                Save Changes
                                                            </button>

                                                        </div>

                                                    </div>

                                                ) : (
                                                    <p>{comment.comment_text}</p>
                                                )}

                                            </div>

                                        </article>
                                    );
                                })}

                            </div>

                        </section>

                    </div>

                    <aside className="detail-right-column">

                        <section className="detail-card detail-progress-card">

                            <h2>Resolution progress</h2>

                            <div className="detail-timeline">

                                <div className="detail-timeline-item">
                                    <span className="detail-timeline-dot"></span>
                                    <div>
                                        <strong>Report submitted</strong>
                                        <p>{formatDateTime(report.created_at)}</p>
                                    </div>
                                </div>

                                {sortedUpdates.map(update => (
                                    <div
                                        className="detail-timeline-item"
                                        key={update.id}
                                    >
                                        <span className="detail-timeline-dot"></span>

                                        <div>
                                            <strong>
                                                {getStatusLabel(update.status)}
                                            </strong>

                                            <p>{formatDateTime(update.created_at)}</p>

                                            <p className="detail-timeline-note">
                                                {update.update_note}
                                            </p>
                                        </div>
                                    </div>
                                ))}

                            </div>

                            {sortedUpdates.length === 0 && (
                                <p className="detail-no-updates">
                                    No official admin progress updates have been recorded yet.
                                    Current report status: {getStatusLabel(report.status)}.
                                </p>
                            )}

                        </section>

                        <section className="detail-card detail-latest-card">

                            <div className="detail-official-label">
                                <span>✓</span>
                                LATEST ADMIN UPDATE
                            </div>

                            {latestUpdate ? (

                                <>
                                    <h3>{getStatusLabel(latestUpdate.status)}</h3>

                                    <p className="detail-latest-message">
                                        {latestUpdate.update_note}
                                    </p>

                                    {latestUpdate.proof_photo_path && (
                                        <img
                                            className="detail-proof-image"
                                            src={`${API_URL}/${latestUpdate.proof_photo_path}`}
                                            alt="Resolution proof"
                                        />
                                    )}

                                    <div className="detail-latest-footer">
                                        <span>
                                            Updated {formatDateTime(latestUpdate.created_at)}
                                        </span>

                                        <strong>
                                            {latestUpdate.admin_name || 'FixNear Admin'}
                                        </strong>
                                    </div>
                                </>

                            ) : (

                                <div className="detail-no-admin-update">
                                    <h3>No official update yet</h3>
                                    <p>
                                        An official administrator update will appear
                                        here when the report is reviewed.
                                    </p>
                                </div>

                            )}

                        </section>

                    </aside>

                </div>

            </main>

        </div>
    );
}

export default ReportDetails;
