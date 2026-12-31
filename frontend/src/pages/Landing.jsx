
function Landing() {
    const categories = [
        "Road Problems",
        "Waste Management",
        "Water Supply",
        "Streetlights",
        "Public Facilities"
    ];

    return (
        <div className="landing-page">
            <header className="landing-header">
                <a href="/" className="brand">FixNear</a>

                <nav className="dashboard-navigation">
                    <a href="/" className="dashboard-active-link">
                        Home
                    </a>
                    <a href="/explore-reports">
                        Explore Reports
                    </a>
                    <a href="/report-problem">
                        Report a Problem
                    </a>
                    <a href="/dashboard">
                        My Dashboard
                    </a>
                </nav>

                <div className="header-actions">
                    <a href="/login" className="login-link">
                        Login
                    </a>
                    <a href="/register" className="signup-button">
                        Register
                    </a>
                </div>
            </header>

            <main>
                <section className="hero-section" id="home">
                    <div className="hero-content">
                        <p className="hero-tag">
                            LOCAL PROBLEM REPORTING PLATFORM
                        </p>

                        <h1>
                            Make Your Community
                            <span> A Better Place.</span>
                        </h1>

                        <p className="hero-description">
                            Report local problems in your neighbourhood,
                            track their progress and stay informed until
                            they are resolved.
                        </p>

                        <div className="hero-buttons">
                            <a href="/register" className="primary-button">
                                Report a Problem
                            </a>
                            <a
                                href="#how-it-works"
                                className="secondary-button"
                            >
                                Learn How It Works
                            </a>
                        </div>

                        <p className="hero-note">
                            Your community. Your voice. Your responsibility.
                        </p>
                    </div>

                    <div className="hero-visual">
                        <div className="map-card">
                            <div className="map-heading">
                                <div>
                                    <h3>Explore Local Issues</h3>
                                    <p>Sample community map</p>
                                </div>
                                <span className="map-location">
                                    Kathmandu
                                </span>
                            </div>

                            <div className="map-area">
                                <div className="map-road road-one"></div>
                                <div className="map-road road-two"></div>
                                <div className="map-road road-three"></div>
                                <div className="map-road road-four"></div>

                                <span className="map-pin pin-one"></span>
                                <span className="map-pin pin-two"></span>
                                <span className="map-pin pin-three"></span>
                            </div>

                            <div className="map-legend">
                                <span>
                                    <i className="legend-pending"></i>
                                    Pending
                                </span>
                                <span>
                                    <i className="legend-progress"></i>
                                    In Progress
                                </span>
                                <span>
                                    <i className="legend-resolved"></i>
                                    Resolved
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="categories-section" id="categories">
                    <div className="section-heading">
                        <p className="section-tag">REPORT LOCAL ISSUES</p>
                        <h2>What Can You Report?</h2>
                        <p>
                            Help identify problems affecting your neighbourhood
                            by choosing the appropriate category.
                        </p>
                    </div>

                    <div className="category-grid">
                        {categories.map((category, index) => (
                            <div className="category-card" key={category}>
                                <span className="category-number">
                                    0{index + 1}
                                </span>
                                <h3>{category}</h3>
                                <p>
                                    Submit an issue and help bring attention
                                    to problems in your community.
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="how-section" id="how-it-works">
                    <div className="section-heading">
                        <p className="section-tag">
                            SIMPLE AND TRANSPARENT
                        </p>
                        <h2>How FixNear Works</h2>
                        <p>
                            Follow three simple steps to report and track
                            local problems.
                        </p>
                    </div>

                    <div className="steps-grid">
                        <div className="step-card">
                            <span>01</span>
                            <h3>Report</h3>
                            <p>
                                Submit the problem with its title, description,
                                location and photographs.
                            </p>
                        </div>

                        <div className="step-card">
                            <span>02</span>
                            <h3>Track</h3>
                            <p>
                                Monitor your report and follow administrator
                                updates as the issue progresses.
                            </p>
                        </div>

                        <div className="step-card">
                            <span>03</span>
                            <h3>Resolve</h3>
                            <p>
                                Check the final status and view resolution
                                updates provided by administrators.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="about-section" id="about">
                    <div>
                        <p className="section-tag">ABOUT FIXNEAR</p>
                        <h2>Better Communities Start With Reporting.</h2>
                    </div>
                    <p>
                        FixNear connects residents and administrators through
                        a simple platform for reporting, managing and tracking
                        local community problems.
                    </p>
                </section>

                <section className="cta-section">
                    <h2>Notice a problem in your area?</h2>
                    <p>
                        Report it through FixNear and help bring attention to it.
                    </p>
                    <a href="/register" className="primary-button">
                        Get Started
                    </a>
                </section>
            </main>

            <footer className="landing-footer">
                <h2>FixNear</h2>
                <p>Local Problem Reporting & Resolution Platform</p>
                <p>© 2026 FixNear. All rights reserved.</p>
            </footer>
        </div>
    );
}

export default Landing;
