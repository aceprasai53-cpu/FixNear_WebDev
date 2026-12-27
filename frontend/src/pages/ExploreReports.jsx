
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCategories, getReports } from '../api/reports';

const API_BASE_URL = 'http://localhost:5000';
const PAGE_SIZE = 3;

function formatDate(dateValue) {
    if (!dateValue) return 'Date not available';

    const value = String(dateValue);

    const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(`${value}T00:00:00`)
        : new Date(value);

    return Number.isNaN(date.getTime())
        ? 'Date not available'
        : date.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
}

function getReportDate(report) {
    return String(
        report.reported_date || report.created_at || ''
    ).slice(0, 10);
}

function ExploreReports() {
    const navigate = useNavigate();

    const [reports, setReports] = useState([]);
    const [categories, setCategories] = useState([]);

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [sortOrder, setSortOrder] = useState('newest');

    const [showMoreFilters, setShowMoreFilters] = useState(false);
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [photosOnly, setPhotosOnly] = useState(false);

    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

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
        const filtered = reports.filter((report) => {
            const searchText = search.trim().toLowerCase();

            const searchableFields = [
                report.title,
                report.address,
                report.description,
                report.category_name,
                report.user_name
            ];

            const matchesSearch =
                !searchText ||
                searchableFields.some(value =>
                    String(value || '').toLowerCase().includes(searchText)
                );

            const matchesCategory =
                selectedCategory === 'all' ||
                String(report.category_id) === selectedCategory;

            const matchesStatus =
                selectedStatus === 'all' ||
                report.status === selectedStatus;

            const reportDate = getReportDate(report);

            const matchesDateFrom =
                !dateFrom || (reportDate && reportDate >= dateFrom);

            const matchesDateTo =
                !dateTo || (reportDate && reportDate <= dateTo);

            const matchesPhotos =
                !photosOnly ||
                (Array.isArray(report.attachments) &&
                    report.attachments.length > 0);

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStatus &&
                matchesDateFrom &&
                matchesDateTo &&
                matchesPhotos
            );
        });

        return filtered.sort((a, b) => {
            const dateA = new Date(
                a.reported_date || a.created_at || 0
            ).getTime();

            const dateB = new Date(
                b.reported_date || b.created_at || 0
            ).getTime();

            return sortOrder === 'newest'
                ? dateB - dateA
                : dateA - dateB;
        });
    }, [
        reports,
        search,
        selectedCategory,
        selectedStatus,
        sortOrder,
        dateFrom,
        dateTo,
        photosOnly
    ]);

    const displayedReports = filteredReports.slice(0, visibleCount);

    const resetFilters = () => {
        setSearch('');
        setSelectedCategory('all');
        setSelectedStatus('all');
        setSortOrder('newest');
        setDateFrom('');
        setDateTo('');
        setPhotosOnly(false);
        setVisibleCount(PAGE_SIZE);
    };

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

    const handleFilterChange = (setter, value) => {
        setter(value);
        setVisibleCount(PAGE_SIZE);
    };

    const hasActiveFilters =
        search ||
        selectedCategory !== 'all' ||
        selectedStatus !== 'all' ||
        dateFrom ||
        dateTo ||
        photosOnly;

    return (
        <div className="dashboard-page">

            {/* HEADER */}

            <header className="dashboard-header">

                <Link to="/" className="auth-brand">
                    FixNear
                </Link>

                <nav className="explore-nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/report-problem">Report a Problem</Link>
                    <Link
                        to="/explore-reports"
                        className="explore-active-nav"
                    >
                        Explore Reports
                    </Link>
                    <Link to="/dashboard">My Dashboard</Link>
                </nav>

                <div className="explore-header-actions">

                    <Link
                        to="/report-problem"
                        className="primary-button"
                    >
                        Report an Issue
                    </Link>

                </div>

            </header>

            <main className="explore-page-content">

                {/* PAGE HEADING */}

                <div className="explore-heading">

                    <p className="section-tag">
                        COMMUNITY DIRECTORY
                    </p>

                    <h1>Explore local reports</h1>

                    <p>
                        See what's happening nearby and follow the
                        issues that matter to you.
                    </p>

                </div>

                {/* MAIN FILTER BAR */}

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
                            onChange={e =>
                                handleFilterChange(setSearch, e.target.value)
                            }
                        />

                    </div>

                    <div className="explore-filter">

                        <label htmlFor="category-filter">
                            Category
                        </label>

                        <select
                            id="category-filter"
                            value={selectedCategory}
                            onChange={e =>
                                handleFilterChange(
                                    setSelectedCategory,
                                    e.target.value
                                )
                            }
                        >

                            <option value="all">All categories</option>

                            {categories.map(category => (
                                <option
                                    key={category.id}
                                    value={String(category.id)}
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
                            onChange={e =>
                                handleFilterChange(
                                    setSelectedStatus,
                                    e.target.value
                                )
                            }
                        >

                            <option value="all">All statuses</option>
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>

                        </select>

                    </div>

                    <div className="explore-filter">

                        <label htmlFor="sort-filter">
                            Sort by
                        </label>

                        <select
                            id="sort-filter"
                            value={sortOrder}
                            onChange={e =>
                                handleFilterChange(
                                    setSortOrder,
                                    e.target.value
                                )
                            }
                        >

                            <option value="newest">Newest first</option>
                            <option value="oldest">Oldest first</option>

                        </select>

                    </div>

                </section>

                {/* MORE FILTERS */}

                <div className="explore-more-filters-row">

                    <button
                        type="button"
                        className="explore-more-filters-button"
                        onClick={() =>
                            setShowMoreFilters(!showMoreFilters)
                        }
                        aria-expanded={showMoreFilters}
                    >
                        <span>☷</span>
                        More filters
                        <span>
                            {showMoreFilters ? '−' : '+'}
                        </span>
                    </button>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            className="explore-reset-button"
                            onClick={resetFilters}
                        >
                            Clear filters
                        </button>
                    )}

                </div>

                {showMoreFilters && (

                    <section className="explore-extra-filters">

                        <div className="explore-filter">

                            <label htmlFor="date-from">
                                From date
                            </label>

                            <input
                                id="date-from"
                                type="date"
                                value={dateFrom}
                                max={dateTo || undefined}
                                onChange={e =>
                                    handleFilterChange(
                                        setDateFrom,
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                        <div className="explore-filter">

                            <label htmlFor="date-to">
                                To date
                            </label>

                            <input
                                id="date-to"
                                type="date"
                                value={dateTo}
                                min={dateFrom || undefined}
                                onChange={e =>
                                    handleFilterChange(
                                        setDateTo,
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                        <label className="explore-photo-filter">

                            <input
                                type="checkbox"
                                checked={photosOnly}
                                onChange={e =>
                                    handleFilterChange(
                                        setPhotosOnly,
                                        e.target.checked
                                    )
                                }
                            />

                            <span>Show reports with photographs only</span>

                        </label>

                    </section>

                )}

                {/* RESULTS HEADING */}

                <div className="explore-results-heading">

                    <h2>
                        {filteredReports.length} reports found
                    </h2>

                    <span>
                        {filteredReports.length === 0
                            ? 'No matching reports'
                            : `Showing ${displayedReports.length} of ${filteredReports.length} reports`
                        }
                    </span>

                </div>

                {/* LOADING */}

                {loading && (
                    <p className="explore-message">
                        Loading reports...
                    </p>
                )}

                {/* ERROR */}

                {!loading && error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                {/* EMPTY STATE */}

                {!loading && !error && filteredReports.length === 0 && (

                    <div className="explore-empty">

                        <h3>No reports found</h3>

                        <p>
                            Try changing your search or filters.
                        </p>

                        <button
                            type="button"
                            className="explore-clear-empty"
                            onClick={resetFilters}
                        >
                            Clear filters
                        </button>

                    </div>

                )}

                {/* REPORT CARDS */}

                {!loading && !error && displayedReports.length > 0 && (

                    <div className="explore-report-grid">

                        {displayedReports.map(report => {

                            const photo = report.attachments?.[0];

                            const hasLocation =
                                report.latitude != null &&
                                report.longitude != null;

                            return (

                                <article
                                    className="explore-report-card"
                                    key={report.id}
                                >

                                    {/* REPORT IMAGE */}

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

                                    {/* REPORT INFORMATION */}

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
                                                {report.address}
                                            </span>

                                            <span>
                                                {formatDate(
                                                    report.reported_date ||
                                                    report.created_at
                                                )}
                                            </span>

                                        </div>

                                        <p className="explore-report-author">
                                            Submitted by: {report.user_name || 'Community member'}
                                        </p>

                                        {/* BOTTOM LINKS */}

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

                {/* LOAD MORE */}

                {!loading &&
                    !error &&
                    displayedReports.length > 0 &&
                    visibleCount < filteredReports.length && (

                        <div className="explore-load-more-container">

                            <button
                                type="button"
                                className="explore-load-more-button"
                                onClick={() =>
                                    setVisibleCount(previous =>
                                        previous + PAGE_SIZE
                                    )
                                }
                            >
                                Load more reports
                            </button>

                            <p>
                                Showing {displayedReports.length} of{' '}
                                {filteredReports.length} reports
                            </p>

                        </div>

                    )}

            </main>

        </div>
    );
}

export default ExploreReports;
