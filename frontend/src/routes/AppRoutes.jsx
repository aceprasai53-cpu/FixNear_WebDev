
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Landing from '../pages/Landing';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import AdminDashboard from '../pages/AdminDashboard';
import ChangePassword from '../pages/ChangePassword';
import TermsAndConditions from '../pages/TermsAndConditions';
import ReportProblem from '../pages/ReportProblem';
import ExploreReports from '../pages/ExploreReports';
import ReportDetails from '../pages/ReportDetails';

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/change-password" element={<ChangePassword />} />
                <Route path="/terms" element={<TermsAndConditions />} />
                <Route path="/report-problem" element={<ReportProblem />} />
                <Route path="/explore-reports" element={<ExploreReports />} />
                <Route path="/reports/:id" element={<ReportDetails />} />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;
