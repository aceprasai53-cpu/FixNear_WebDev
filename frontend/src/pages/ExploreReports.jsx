
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCategories, getReports } from '../api/reports';

const API_BASE_URL = 'http://localhost:5000';

function formatDate(dateValue) {
    if (!dateValue) return 'Date not available';

    const value = String(dateValue);

    const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(`${value}T00:00:00`)
        : new Date(value);

    return Number.isNaN(date.getTime())
        ? 'Date not available'
        : date.toLocaleDateString();
}

function ExploreReports() {
    const navigate = useNavigate();

    const [reports, setReports] = useState([]);
    const [categories, setCategories] = useState([]);

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            navigate('/login');
            return;
        }

        const loadData = async () => {
            try {
                setError('');

                const [reportData, categoryData] = await Promise.all([
                    getReports(),
                    getCategories()
                ]);

                setReports(reportData || []);
                setCategories(categoryData || []);
            } catch (err) {
                setError(err.message || 'Unable to load reports.');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [navigate]);

    const filteredReports = useMemo(() => {
        return reports.filter((report) => {
            const searchText = search.trim().toLowerCase();

            const matchesSearch =
                !searchText ||
                report.title?.toLowerCase().includes(searchText) ||
                report.address?.toLowerCase().includes(searchText) ||
                report.description?.toLowerCase().includes(searchText);

            const matchesCategory =
                selectedCategory === 'all' ||
                String(report.category_id) === selectedCategory;

            const matchesStatus =
                selectedStatus === 'all' ||
                report.status === selectedStatus;

            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [reports, search, selectedCategory, selectedStatus]);

    const getStatusClass = (status) => {
        switch (status) {
            case 'pending':
                return 'report-status-pending';
            case 'in_progress':
                return 'report-status-progress';
            case 'resolved':
                return 'report-status-resolved';
            default:
                return 'report-status-pending';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'in_progress':
                return 'In Progress';
            case 'resolved':
                return 'Resolved';
            case 'pending':
                return 'Pending';
            default:
                return status || 'Unknown';
        }
    };

    return (
        <div className="dashboard-page">
            <header className="dashboard-header">
                <Link to="/" className="auth-brand">
                    FixNear
                </Link>

                <div className="explore-header-actions">
                    <Link to="/dashboard" className="dashboard-logout">
                        Dashboard
                    </Link>

                    <Link to="/report-problem" className="primary-button">
                        Report a Problem
                    </Link>
                </div>
            </header>

            <main className="explore-page-content">
                <div className="explore-heading">
                    <p className="section-tag">COMMUNITY REPORTS</p>

                    <h1>Explore Reports</h1>

                    <p>
                        Discover local problems reported by your community
                        and follow their progress.
                    </p>
                </div>

                <section className="explore-filter-panel">
                    <div className="explore-search">
                        <label htmlFor="report-search">
                            Search reports
                        </label>

                        <input
                            id="report-search"
                            type="search"
                            placeholder="Search by title, location or description..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="explore-filter">
                        <label htmlFor="category-filter">
                            Category
                        </label>

                        <select
                            id="category-filter"
                            value={selectedCategory}
                            onChange={(e) =>
                                setSelectedCategory(e.target.value)
                            }
                        >
                            <option value="all">All categories</option>

                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="explore-filter">
                        <label htmlFor="status-filter">
                            Status
                        </label>

                        <select
                            id="status-filter"
                            value={selectedStatus}
                            onChange={(e) =>
                                setSelectedStatus(e.target.value)
                            }
                        >
                            <option value="all">All statuses</option>
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                        </select>
                    </div>
                </section>

                <div className="explore-results-heading">
                    <h2>Community Reports</h2>

                    <span>
                        {filteredReports.length} reports found
                    </span>
                </div>

                {loading && (
                    <p className="explore-message">
                        Loading reports...
                    </p>
                )}

                {!loading && error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                {!loading && !error && filteredReports.length === 0 && (
                    <div className="explore-empty">
                        <h3>No reports found</h3>
                        <p>
                            Try changing your search or filters.
                        </p>
                    </div>
                )}

                {!loading && !error && filteredReports.length > 0 && (
                    <div className="explore-report-grid">
                        {filteredReports.map((report) => {
                            const photo = report.attachments?.[0];

                            const hasLocation =
                                report.latitude != null &&
                                report.longitude != null;

                            return (
                                <article
                                    className="explore-report-card"
                                    key={report.id}
                                >
                                    {photo?.file_path ? (
                                        <img
                                            className="explore-report-image"
                                            src={`${API_BASE_URL}/${photo.file_path}`}
                                            alt={report.title}
                                        />
                                    ) : (
                                        <div className="explore-report-image explore-no-image">
                                            No photograph available
                                        </div>
                                    )}

                                    <div className="explore-report-body">
                                        <div className="explore-report-top">
                                            <span className="explore-category">
                                                {report.category_name || 'Uncategorized'}
                                            </span>

                                            <span
                                                className={`report-status ${getStatusClass(report.status)}`}
                                            >
                                                {getStatusLabel(report.status)}
                                            </span>
                                        </div>

                                        <h3>{report.title}</h3>

                                        <p className="explore-report-description">
                                            {report.description}
                                        </p>

                                        <div className="explore-report-meta">
                                            <span>
                                                Location: {report.address}
                                            </span>

                                            <span>
                                                Reported: {formatDate(
                                                    report.reported_date || report.created_at
                                                )}
                                            </span>
                                        </div>

                                        <p className="explore-report-author">
                                            Submitted by: {report.user_name || 'Community member'}
                                        </p>

                                        <div className="explore-report-links">
                                            {hasLocation ? (
                                                <a
                                                    className="explore-map-link"
                                                    href={`https://www.openstreetmap.org/?mlat=${report.latitude}&mlon=${report.longitude}#map=16/${report.latitude}/${report.longitude}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    View location on map
                                                </a>
                                            ) : (
                                                <span></span>
                                            )}

                                            <Link
                                                to={`/reports/${report.id}`}
                                                className="explore-view-details"
                                            >
                                                View Details →
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}

export default ExploreReports;
