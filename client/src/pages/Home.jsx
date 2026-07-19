import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import SearchBar from "../components/SearchBar";
import JobCard from "../components/JobCard";
import SkeletonTicket from "../components/SkeletonTicket";

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0 });

  useEffect(() => {
    api
      .get("/jobs", { params: { limit: 6, featured: true } })
      .then(({ data }) => {
        setJobs(data.jobs);
        setStats({ total: data.total });
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="inner fade-up">
          <span className="eyebrow">{stats.total || "Hundreds of"} open roles, updated daily</span>
          <h1>Find work that fits the life you're building.</h1>
          <p className="lead">
            Search open roles from real companies, apply in minutes, and track every
            application from one dashboard — no account required to browse.
          </p>
          <SearchBar />
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Fresh off the board</span>
            <h2 style={{ margin: 0 }}>Featured listings</h2>
          </div>
          <Link to="/jobs" className="btn btn-outline">Browse all jobs</Link>
        </div>

        {loading ? (
          <SkeletonTicket count={4} />
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <p>No jobs posted yet — check back soon, or be the first to post one.</p>
            <Link to="/register" className="btn btn-primary">Post a job as an employer</Link>
          </div>
        ) : (
          <div className="job-list">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>

      <section className="section container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Why JobBoard</span>
            <h2 style={{ margin: 0 }}>Built for both sides of the hire</h2>
          </div>
        </div>
        <div className="grid-3">
          <div className="feature-card">
            <div className="icon-badge">🎯</div>
            <h3 style={{ fontSize: "1.05rem" }}>For candidates</h3>
            <p style={{ color: "var(--ink-soft)", fontSize: "0.92rem" }}>
              Build a profile once, upload your resume, and apply to roles with a single click.
              Track every application's status from your dashboard.
            </p>
            <Link to="/register" className="btn btn-outline btn-sm">Create candidate profile</Link>
          </div>
          <div className="feature-card">
            <div className="icon-badge">📌</div>
            <h3 style={{ fontSize: "1.05rem" }}>For employers</h3>
            <p style={{ color: "var(--ink-soft)", fontSize: "0.92rem" }}>
              Post a role in minutes, manage applicants in one place, and move candidates
              through review, interview, and hire stages.
            </p>
            <Link to="/register" className="btn btn-outline btn-sm">Post your first job</Link>
          </div>
          <div className="feature-card">
            <div className="icon-badge">✉️</div>
            <h3 style={{ fontSize: "1.05rem" }}>Stay in the loop</h3>
            <p style={{ color: "var(--ink-soft)", fontSize: "0.92rem" }}>
              Automatic email notifications confirm every application and alert you the
              moment your status changes — no need to keep refreshing.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
