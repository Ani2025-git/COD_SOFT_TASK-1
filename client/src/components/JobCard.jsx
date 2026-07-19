import { Link } from "react-router-dom";

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return `${months} mo ago`;
}

function formatSalary(job) {
  if (!job.salaryMin && !job.salaryMax) return null;
  const fmt = (n) => `${n >= 1000 ? Math.round(n / 1000) + "k" : n}`;
  const currency = job.currency === "USD" ? "$" : job.currency + " ";
  if (job.salaryMin && job.salaryMax) return `${currency}${fmt(job.salaryMin)}–${fmt(job.salaryMax)}`;
  return `${currency}${fmt(job.salaryMin || job.salaryMax)}+`;
}

export default function JobCard({ job }) {
  const salary = formatSalary(job);

  return (
    <Link to={`/jobs/${job._id}`} className="job-ticket">
      <div className="ticket-main">
        <div className="job-title">{job.title}</div>
        <div className="job-company">{job.companyName} · {job.location}</div>
        <div className="job-meta-row">
          <span className="tag tag-accent">{job.jobType}</span>
          <span className="tag">{job.category}</span>
        </div>
        <p className="snippet">{job.description}</p>
      </div>
      <div className="ticket-stub">
        {salary && <span className="salary">{salary}</span>}
        <span className="posted">Posted {timeAgo(job.createdAt)}</span>
        <span className="posted">{job.applicantCount || 0} applicants</span>
      </div>
    </Link>
  );
}
