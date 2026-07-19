import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import SearchBar from "../components/SearchBar";
import JobCard from "../components/JobCard";
import SkeletonTicket from "../components/SkeletonTicket";

export default function JobListings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const page = parseInt(searchParams.get("page") || "1");
  const category = searchParams.get("category") || "";

  const fetchJobs = useCallback(() => {
    setLoading(true);
    setError("");
    const params = Object.fromEntries(searchParams.entries());
    api
      .get("/jobs", { params })
      .then(({ data }) => {
        setJobs(data.jobs);
        setTotal(data.total);
        setPages(data.pages);
      })
      .catch(() => setError("Couldn't load job listings. Please try again."))
      .finally(() => setLoading(false));
  }, [searchParams]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    api.get("/jobs/categories").then(({ data }) => setCategories(data.categories)).catch(() => {});
  }, []);

  const handleSearch = ({ q, location, jobType }) => {
    const params = {};
    if (q) params.q = q;
    if (location) params.location = location;
    if (jobType) params.jobType = jobType;
    if (category) params.category = category;
    setSearchParams(params);
  };

  const setCategory = (cat) => {
    const params = Object.fromEntries(searchParams.entries());
    if (cat) params.category = cat;
    else delete params.category;
    delete params.page;
    setSearchParams(params);
  };

  const goToPage = (p) => {
    const params = Object.fromEntries(searchParams.entries());
    params.page = p;
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <section className="hero" style={{ paddingBottom: "40px" }}>
        <div className="inner">
          <span className="eyebrow">Find jobs</span>
          <h1 style={{ fontSize: "2rem" }}>Search open roles</h1>
          <SearchBar
            initial={{
              q: searchParams.get("q") || "",
              location: searchParams.get("location") || "",
              jobType: searchParams.get("jobType") || "",
            }}
            onSearch={handleSearch}
          />
        </div>
      </section>

      <section className="section container">
        {categories.length > 0 && (
          <div className="job-meta-row" style={{ marginBottom: "22px" }}>
            <button
              className="tag"
              style={{ border: "none", cursor: "pointer", background: !category ? "var(--brand)" : undefined, color: !category ? "#fff" : undefined }}
              onClick={() => setCategory("")}
            >
              All categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                className="tag"
                style={{
                  border: "none",
                  cursor: "pointer",
                  background: category === cat ? "var(--brand)" : undefined,
                  color: category === cat ? "#fff" : undefined,
                }}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="section-head">
          <h2 style={{ margin: 0, fontSize: "1.2rem" }}>
            {loading ? "Searching…" : `${total} job${total === 1 ? "" : "s"} found`}
          </h2>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <SkeletonTicket count={5} />
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <p>No jobs match your search. Try broadening your filters.</p>
          </div>
        ) : (
          <>
            <div className="job-list">
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>

            {pages > 1 && (
              <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "32px" }}>
                <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
                  ← Previous
                </button>
                <span style={{ alignSelf: "center", fontSize: "0.85rem", color: "var(--ink-soft)" }}>
                  Page {page} of {pages}
                </span>
                <button className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => goToPage(page + 1)}>
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
