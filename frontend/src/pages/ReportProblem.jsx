
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCategories, createReport } from '../api/reports';
import LocationPicker from '../components/LocationPicker';

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function ReportProblem() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [categoryId, setCategoryId] = useState('');
    const [title, setTitle] = useState('');
    const [address, setAddress] = useState('');
    const [description, setDescription] = useState('');
    const [reportedDate, setReportedDate] = useState(getTodayDate());

    const [latitude, setLatitude] = useState(null);
    const [longitude, setLongitude] = useState(null);
    const [photo, setPhoto] = useState(null);

    const [loading, setLoading] = useState(false);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [locationLoading, setLocationLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            navigate('/login');
            return;
        }

        const loadCategories = async () => {
            try {
                const data = await getCategories();
                setCategories(data || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoadingCategories(false);
            }
        };

        loadCategories();
    }, [navigate]);

    const handleLocationChange = (location) => {
        setLatitude(location.latitude);
        setLongitude(location.longitude);
        setError('');
    };

    const handleCurrentLocation = () => {
        setError('');

        if (!navigator.geolocation) {
            setError('Your browser does not support location services.');
            return;
        }

        setLocationLoading(true);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                handleLocationChange({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                });

                setLocationLoading(false);
            },
            (locationError) => {
                let message = 'Unable to retrieve your location.';

                if (locationError.code === 1) {
                    message = 'Location permission was denied. Please allow location access in your browser.';
                } else if (locationError.code === 2) {
                    message = 'Your current location is unavailable.';
                } else if (locationError.code === 3) {
                    message = 'Location request timed out. Please try again.';
                }

                setError(message);
                setLocationLoading(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    };

    const handlePhotoChange = (e) => {
        const selectedFile = e.target.files[0];

        setError('');
        setPhoto(null);

        if (!selectedFile) return;

        const allowedTypes = ['image/jpeg', 'image/png'];
        const allowedExtensions = ['.jpg', '.jpeg', '.png'];

        const extension = selectedFile.name
            .substring(selectedFile.name.lastIndexOf('.'))
            .toLowerCase();

        if (
            !allowedTypes.includes(selectedFile.type) ||
            !allowedExtensions.includes(extension)
        ) {
            setError('Only JPG, JPEG and PNG images are allowed.');
            e.target.value = '';
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            setError('Image size must not exceed 10 MB.');
            e.target.value = '';
            return;
        }

        setPhoto(selectedFile);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (
            !categoryId ||
            title.trim().length < 8 ||
            !address.trim() ||
            !description.trim() ||
            !reportedDate
        ) {
            setError('Please complete all required fields. The problem title must contain at least 8 characters.');
            return;
        }

        if (title.trim().length > 200) {
            setError('Title cannot exceed 200 characters.');
            return;
        }

        setLoading(true);

        try {
            await createReport({
                category_id: categoryId,
                title: title.trim(),
                address: address.trim(),
                description: description.trim(),
                reported_date: reportedDate,
                latitude,
                longitude,
                photo
            });

            setSuccess('Your report was submitted successfully.');

            setCategoryId('');
            setTitle('');
            setAddress('');
            setDescription('');
            setReportedDate(getTodayDate());
            setLatitude(null);
            setLongitude(null);
            setPhoto(null);

            e.target.reset();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-page">
            <header className="dashboard-header">
    <Link to="/" className="auth-brand">FixNear</Link>

    <nav className="dashboard-navigation">
        <Link to="/">Home</Link>
        <Link to="/explore-reports">Explore Reports</Link>
        <Link to="/report-problem" className="dashboard-active-link">
            Report a Problem
        </Link>
        <Link to="/dashboard">My Dashboard</Link>
    </nav>
</header>

            <main className="dashboard-content report-page-content">
                <div className="report-page-heading">
                    <p className="section-tag">COMMUNITY REPORTING</p>
                    <h1>Report a Problem</h1>
                    <p className="dashboard-description">
                        Help improve your community by reporting a local problem.
                        Provide accurate details so it can be addressed.
                    </p>
                </div>

                <div className="report-form-card">
                    <form onSubmit={handleSubmit}>
                        <section className="report-form-section">
                            <div className="report-section-heading">
                                <span className="report-section-number">1</span>
                                <div>
                                    <h2>Issue details</h2>
                                    <p>Tell us what happened and where.</p>
                                </div>
                            </div>

                            <label htmlFor="title">Problem title *</label>
                            <input
                                id="title"
                                type="text"
                                placeholder="Example: Large pothole on main road"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                minLength={8}
                                maxLength={200}
                                required
                            />
                            <small>Be clear and specific (minimum 8 characters).</small>

                            <label htmlFor="category">Category *</label>
                            <select
                                id="category"
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                required
                                disabled={loadingCategories}
                            >
                                <option value="">
                                    {loadingCategories
                                        ? 'Loading categories...'
                                        : 'Select a category'}
                                </option>

                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>

                            <label htmlFor="description">Detailed description *</label>
                            <textarea
                                id="description"
                                placeholder="Describe the problem, its condition and how it affects the community..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={5}
                                required
                            />
                        </section>

                        <section className="report-form-section">
                            <div className="report-section-heading">
                                <span className="report-section-number">2</span>
                                <div>
                                    <h2>Location and date</h2>
                                    <p>Help responders find the issue.</p>
                                </div>
                            </div>

                            <label htmlFor="address">Street address *</label>
                            <input
                                id="address"
                                type="text"
                                placeholder="Enter the street address or nearby landmark"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                maxLength={255}
                                required
                            />

                            <label htmlFor="reportedDate">Date reported *</label>
                            <input
                                id="reportedDate"
                                type="date"
                                value={reportedDate}
                                max={getTodayDate()}
                                onChange={(e) => setReportedDate(e.target.value)}
                                required
                            />

                            <div className="map-section-heading">
                                <label>Pinpoint the location</label>
                                <p>
                                    Select the exact location by clicking on the map.
                                </p>
                            </div>

                            <LocationPicker
                                latitude={latitude}
                                longitude={longitude}
                                onLocationChange={handleLocationChange}
                            />

                            {latitude !== null && longitude !== null && (
                                <div className="selected-location">
                                    Location selected: {latitude.toFixed(6)}, {longitude.toFixed(6)}
                                </div>
                            )}

                            <button
                                type="button"
                                className="location-button"
                                onClick={handleCurrentLocation}
                                disabled={locationLoading}
                            >
                                {locationLoading
                                    ? 'Finding your location...'
                                    : 'Use current location'}
                            </button>
                        </section>

                        <section className="report-form-section">
                            <div className="report-section-heading">
                                <span className="report-section-number">3</span>
                                <div>
                                    <h2>Add a photograph</h2>
                                    <p>
                                        A clear image helps verify and resolve the report.
                                    </p>
                                </div>
                            </div>

                            <label htmlFor="photo" className="photo-upload-area">
                                <span className="photo-upload-icon">+</span>
                                <strong>
                                    Drop a photograph here, or browse files
                                </strong>
                                <span>JPG, JPEG or PNG · Maximum 10 MB</span>
                            </label>

                            <input
                                id="photo"
                                className="photo-file-input"
                                type="file"
                                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                                onChange={handlePhotoChange}
                            />

                            {photo && (
                                <p className="selected-photo">
                                    Selected photograph: {photo.name}
                                    {' '}({(photo.size / 1024).toFixed(1)} KB)
                                </p>
                            )}
                        </section>

                        {error && (
                            <p className="auth-error">{error}</p>
                        )}

                        {success && (
                            <p className="auth-success">{success}</p>
                        )}

                        <div className="report-form-actions">
                            <button
                                type="button"
                                className="report-cancel-button"
                                onClick={() => navigate('/dashboard')}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={loading || loadingCategories}
                            >
                                {loading ? 'Submitting...' : 'Submit Report'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}

export default ReportProblem;
