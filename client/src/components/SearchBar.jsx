import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SearchBar({ initial = {}, onSearch, dark = false }) {
  const [q, setQ] = useState(initial.q || "");
  const [location, setLocation] = useState(initial.location || "");
  const [jobType, setJobType] = useState(initial.jobType || "");
  const navigate = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (location) params.set("location", location);
    if (jobType) params.set("jobType", jobType);

    if (onSearch) {
      onSearch({ q, location, jobType });
    } else {
      navigate(`/jobs?${params.toString()}`);
    }
  };

  return (
    <form className="search-box" onSubmit={submit} role="search" aria-label="Search jobs">
      <div className="field-group" style={{ flex: 2 }}>
        <span className="icon">🔍</span>
        <input
          type="text"
          placeholder="Job title, keyword, or company"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Keyword"
        />
      </div>
      <div className="field-group">
        <span className="icon">📍</span>
        <input
          type="text"
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          aria-label="Location"
        />
      </div>
      <div className="field-group">
        <select value={jobType} onChange={(e) => setJobType(e.target.value)} aria-label="Job type">
          <option value="">All job types</option>
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Contract</option>
          <option>Internship</option>
          <option>Remote</option>
        </select>
      </div>
      <button type="submit" className="btn btn-primary">Search jobs</button>
    </form>
  );
}
