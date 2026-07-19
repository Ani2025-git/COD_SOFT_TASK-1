import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

const emptyForm = {
  title: "",
  category: "",
  jobType: "Full-time",
  location: "",
  salaryMin: "",
  salaryMax: "",
  currency: "USD",
  description: "",
  responsibilities: "",
  requirements: "",
};

export default function PostJob() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingJob, setLoadingJob] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/jobs/${id}`).then(({ data }) => {
      const j = data.job;
      setForm({
        title: j.title,
        category: j.category,
        jobType: j.jobType,
        location: j.location,
        salaryMin: j.salaryMin || "",
        salaryMax: j.salaryMax || "",
        currency: j.currency || "USD",
        description: j.description,
        responsibilities: j.responsibilities || "",
        requirements: j.requirements || "",
      });
      setLoadingJob(false);
    });
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        ...form,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
      };
      if (isEdit) {
        await api.put(`/jobs/${id}`, payload);
      } else {
        await api.post("/jobs", payload);
      }
      navigate("/employer/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save this job posting.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingJob) return <div className="container section"><div className="spinner" /></div>;

  return (
    <div className="container section" style={{ maxWidth: "720px" }}>
      <h1 style={{ fontSize: "1.7rem" }}>{isEdit ? "Edit job posting" : "Post a new job"}</h1>
      <p style={{ color: "var(--ink-soft)", marginBottom: "24px" }}>
        Fill in the details below — candidates will see this exactly as written.
      </p>

      <div className="card card-pad">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="title">Job title *</label>
            <input id="title" name="title" required value={form.title} onChange={handleChange} placeholder="e.g. Senior Frontend Engineer" />
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="category">Category *</label>
              <input id="category" name="category" required value={form.category} onChange={handleChange} placeholder="e.g. Engineering" />
            </div>
            <div className="field">
              <label htmlFor="jobType">Job type *</label>
              <select id="jobType" name="jobType" value={form.jobType} onChange={handleChange}>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
                <option>Internship</option>
                <option>Remote</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="location">Location *</label>
            <input id="location" name="location" required value={form.location} onChange={handleChange} placeholder="e.g. Remote, or New York, NY" />
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="salaryMin">Salary min</label>
              <input id="salaryMin" name="salaryMin" type="number" min="0" value={form.salaryMin} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="salaryMax">Salary max</label>
              <input id="salaryMax" name="salaryMax" type="number" min="0" value={form.salaryMax} onChange={handleChange} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="description">Job description *</label>
            <textarea id="description" name="description" required value={form.description} onChange={handleChange} />
          </div>

          <div className="field">
            <label htmlFor="responsibilities">Responsibilities</label>
            <textarea id="responsibilities" name="responsibilities" value={form.responsibilities} onChange={handleChange} />
          </div>

          <div className="field">
            <label htmlFor="requirements">Requirements</label>
            <textarea id="requirements" name="requirements" value={form.requirements} onChange={handleChange} />
          </div>

          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? "Saving…" : isEdit ? "Save changes" : "Publish job"}
          </button>
        </form>
      </div>
    </div>
  );
}
