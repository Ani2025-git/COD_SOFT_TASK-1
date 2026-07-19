import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import JobListings from "./pages/JobListings";
import JobDetail from "./pages/JobDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import EmployerDashboard from "./pages/EmployerDashboard";
import CandidateDashboard from "./pages/CandidateDashboard";
import PostJob from "./pages/PostJob";
import ApplyJob from "./pages/ApplyJob";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<JobListings />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/jobs/:id/apply" element={
          <ProtectedRoute role="candidate"><ApplyJob /></ProtectedRoute>
        } />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/employer/dashboard" element={
          <ProtectedRoute role="employer"><EmployerDashboard /></ProtectedRoute>
        } />
        <Route path="/employer/post-job" element={
          <ProtectedRoute role="employer"><PostJob /></ProtectedRoute>
        } />
        <Route path="/employer/edit-job/:id" element={
          <ProtectedRoute role="employer"><PostJob /></ProtectedRoute>
        } />

        <Route path="/candidate/dashboard" element={
          <ProtectedRoute role="candidate"><CandidateDashboard /></ProtectedRoute>
        } />

        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer className="site-footer">
        <div className="inner">
          <span>© {new Date().getFullYear()} JobBoard. Built for people who make things.</span>
          <span>Made with React, Node.js & MongoDB</span>
        </div>
      </footer>
    </>
  );
}
