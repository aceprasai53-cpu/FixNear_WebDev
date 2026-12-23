
import { Link } from 'react-router-dom';

function TermsAndConditions() {
    return (
        <div className="auth-page">
            <div className="auth-card">
                <Link to="/" className="auth-brand">
                    FixNear
                </Link>

                <h1>Terms and Conditions</h1>

                <p className="auth-subtitle">
                    Please read these terms before using FixNear.
                </p>

                <div className="terms-content">
                    <h3>1. Acceptance of Terms</h3>
                    <p>By using FixNear, you agree to follow these terms.</p>

                    <h3>2. User Accounts</h3>
                    <p>Users must provide accurate information and keep their login credentials secure.</p>

                    <h3>3. Reporting Local Problems</h3>
                    <p>Users should submit genuine reports with accurate information about local problems.</p>

                    <h3>4. Uploaded Content</h3>
                    <p>Users must upload only relevant and appropriate images and files.</p>

                    <h3>5. User Responsibilities</h3>
                    <p>Users must not submit false reports, harass others or misuse the platform.</p>

                    <h3>6. Administration</h3>
                    <p>Administrators may review reports, manage categories and update report statuses.</p>

                    <h3>7. Service Availability</h3>
                    <p>FixNear aims to provide reliable service, but uninterrupted availability is not guaranteed.</p>

                    <h3>8. Changes to These Terms</h3>
                    <p>These terms may be updated as the platform develops.</p>

                    <h3>9. Contact</h3>
                    <p>Users may contact FixNear administration with questions or concerns.</p>
                </div>

                <Link to="/register" className="primary-button">
                    Back to Registration
                </Link>

                <Link to="/" className="back-home">
                    Back to Home
                </Link>
            </div>
        </div>
    );
}

export default TermsAndConditions;
