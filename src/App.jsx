import { useEffect, useMemo, useState } from "react";
import {
  FaRocket,
  FaPlus,
  FaTrash,
  FaEdit,
  FaSearch,
  FaDownload,
  FaBriefcase,
  FaCheckCircle,
  FaCalendarAlt,
  FaExclamationTriangle,
  FaClipboardCheck,
  FaUndo,
  FaInfoCircle,
} from "react-icons/fa";

const today = new Date().toISOString().split("T")[0];
const maxDate = "2035-12-31";

const defaultDrives = [
  {
    id: 1,
    company: "Zoho",
    role: "Software Developer",
    deadline: "2026-07-10",
    status: "Applied",
    priority: "High",
    salary: "8 LPA",
    round: "Coding Round",
    notes: "Revise arrays, strings, SQL and previous Zoho pattern.",
    checklist: { resume: true, aptitude: true, coding: false, hr: false },
  },
];

const emptyForm = {
  company: "",
  role: "",
  deadline: "",
  status: "Not Applied",
  priority: "Medium",
  salary: "",
  round: "",
  notes: "",
  checklist: { resume: false, aptitude: false, coding: false, hr: false },
};

function App() {
  const [drives, setDrives] = useState(() => {
    const saved = localStorage.getItem("placementPilotPro");
    return saved ? JSON.parse(saved) : defaultDrives;
  });

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");

  useEffect(() => {
    localStorage.setItem("placementPilotPro", JSON.stringify(drives));
  }, [drives]);

  const cleanText = (value) => value.replace(/\s+/g, " ").trim();

  const validateForm = () => {
    const newErrors = {};
    const company = cleanText(form.company);
    const role = cleanText(form.role);

    if (!company) newErrors.company = "Company name is required.";
    else if (!/[a-zA-Z]/.test(company))
      newErrors.company = "Company name must contain letters.";
    else if (company.length < 2)
      newErrors.company = "Company name is too short.";

    if (!role) newErrors.role = "Role is required.";
    else if (!/[a-zA-Z]/.test(role))
      newErrors.role = "Role cannot contain only numbers.";
    else if (role.length < 3)
      newErrors.role = "Role should be at least 3 characters.";

    if (!form.deadline) newErrors.deadline = "Deadline is required.";
    else if (form.deadline < today)
      newErrors.deadline = "Deadline cannot be a past date.";
    else if (form.deadline > maxDate)
      newErrors.deadline = "Please enter a realistic year before 2036.";

    if (form.salary && !/^[0-9.]+\s?(LPA|lpa|K|k|₹)?$/.test(form.salary.trim()))
      newErrors.salary = "Use format like 4 LPA, 8.5 LPA or 30000.";

    if (form.round && !/[a-zA-Z]/.test(form.round))
      newErrors.round = "Round name must contain letters.";

    if (form.notes.length > 180)
      newErrors.notes = "Notes should be below 180 characters.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const daysLeft = (date) => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  };

  const handleChange = (e) => {
    let { name, value } = e.target;

    if (name === "company" || name === "role" || name === "round") {
      value = value.replace(/[^a-zA-Z0-9 .,&+-]/g, "");
    }

    if (name === "salary") {
      value = value.replace(/[^0-9a-zA-Z. ₹]/g, "");
    }

    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleChecklist = (key) => {
    setForm({
      ...form,
      checklist: { ...form.checklist, [key]: !form.checklist[key] },
    });
  };

  const addDrive = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const finalForm = {
      ...form,
      company: cleanText(form.company),
      role: cleanText(form.role),
      round: cleanText(form.round),
      salary: cleanText(form.salary),
      notes: cleanText(form.notes),
    };

    if (editId) {
      setDrives(drives.map((d) => (d.id === editId ? { ...finalForm, id: editId } : d)));
      setEditId(null);
    } else {
      setDrives([{ ...finalForm, id: Date.now() }, ...drives]);
    }

    setForm(emptyForm);
    setErrors({});
  };

  const editDrive = (drive) => {
    setForm(drive);
    setEditId(drive.id);
    setErrors({});
    window.scrollTo({ top: 520, behavior: "smooth" });
  };

const deleteDrive = (id) => {
  if (window.confirm("Are you sure you want to delete this drive?")) {
    setDrives(drives.filter((d) => d.id !== id));
  }
};

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
    setErrors({});
  };

  const filteredDrives = useMemo(() => {
    return drives.filter((d) => {
      const matchSearch =
        d.company.toLowerCase().includes(search.toLowerCase()) ||
        d.role.toLowerCase().includes(search.toLowerCase());

      const matchStatus = filterStatus === "All" || d.status === filterStatus;
      const matchPriority = filterPriority === "All" || d.priority === filterPriority;

      return matchSearch && matchStatus && matchPriority;
    });
  }, [drives, search, filterStatus, filterPriority]);

  const total = drives.length;
  const applied = drives.filter((d) => d.status === "Applied").length;
  const interview = drives.filter((d) => d.status === "Interview").length;
  const selected = drives.filter((d) => d.status === "Selected").length;
  const rejected = drives.filter((d) => d.status === "Rejected").length;
  const urgent = drives.filter((d) => {
    const left = daysLeft(d.deadline);
    return left >= 0 && left <= 3;
  }).length;

  const completedTasks = drives.reduce(
    (sum, d) => sum + Object.values(d.checklist || {}).filter(Boolean).length,
    0
  );

  const totalTasks = total * 4;

  const readinessScore = total
    ? Math.max(
        0,
        Math.min(
          100,
          Math.round(
            selected * 22 +
              interview * 14 +
              applied * 8 +
              (completedTasks / Math.max(totalTasks, 1)) * 42 -
              rejected * 5 -
              urgent * 3
          )
        )
      )
    : 0;

  const exportCSV = () => {

  if (drives.length === 0) {
    alert("No drives available to export.");
    return;
  }

  const header =
      "Company,Role,Deadline,Status,Priority,Package,Round,Notes,Resume,Aptitude,Coding,HR\n";

    const rows = drives
      .map((d) =>
        [
          d.company,
          d.role,
          d.deadline,
          d.status,
          d.priority,
          d.salary,
          d.round,
          d.notes,
          d.checklist.resume ? "Yes" : "No",
          d.checklist.aptitude ? "Yes" : "No",
          d.checklist.coding ? "Yes" : "No",
          d.checklist.hr ? "Yes" : "No",
        ]
          .map((v) => `"${v || ""}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "placement-readiness-report.csv";
    a.click();
  };

  return (
    <div className="app">
      <div className="glow glow-one"></div>
      <div className="glow glow-two"></div>

      <nav className="top-nav">
        <div className="logo">
          Drive<span>Desk</span>
        </div>

        <a
          href="https://digitalheroesco.com"
          target="_blank"
          rel="noreferrer"
          className="dh-link"
        >
          Built for Digital Heroes
        </a>
      </nav>

      <section className="hero">
        <div className="hero-left">
          <p className="mini-title">Placement Drive Organizer for Students</p>
          <h1>
            Never miss a placement
            <br />
            deadline again.
          </h1>

          <p className="hero-desc">
            DriveDesk helps students track company applications, interview rounds,
            preparation checklists, notes, deadlines and readiness score in one clean
            dashboard.
          </p>

          <div className="hero-actions">
            <a href="#tracker" className="primary-btn">
              <FaRocket /> Open Tracker
            </a>

            <button onClick={exportCSV} className="secondary-btn">
              <FaDownload /> Export CSV
            </button>
          </div>

          <p className="owner">Harini L S | harini.2766@gmail.com</p>
        </div>

        <div className="score-card">
          <div className="score-label">
            <FaInfoCircle /> Placement Readiness Score
          </div>

          <div className="circle-score">
            <span>{readinessScore}</span>
            <small>/100</small>
          </div>

          <h3>How prepared are you?</h3>
          <p>
            This score is calculated from application stage, checklist completion,
            interview progress and upcoming deadline urgency.
          </p>
        </div>
      </section>

      <section className="container-fluid px-4 px-lg-5 stats-section">
        <div className="row g-4">
          <StatCard icon={<FaBriefcase />} title="Total Drives" value={total} />
          <StatCard icon={<FaCheckCircle />} title="Applied" value={applied} />
          <StatCard icon={<FaRocket />} title="Interviews" value={interview} />
          <StatCard icon={<FaExclamationTriangle />} title="Urgent Deadlines" value={urgent} />
        </div>
      </section>

      <section className="container-fluid px-4 px-lg-5 main-section" id="tracker">
        <div className="row g-4">
          <div className="col-xl-4">
            <div className="glass-card form-panel">
              <div className="section-head">
                <h2>{editId ? "Update Drive" : "Add Placement Drive"}</h2>
                <p>Enter valid placement details. Wrong formats are blocked.</p>
              </div>

              <form onSubmit={addDrive}>
                <FieldError error={errors.company} />
                <input
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="Company name"
                  maxLength="40"
                />

                <FieldError error={errors.role} />
                <input
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  placeholder="Role / Position"
                  maxLength="45"
                />

                <div className="two-col">
                  <div>
                    <FieldError error={errors.salary} />
                    <input
                      name="salary"
                      value={form.salary}
                      onChange={handleChange}
                      placeholder="Package Eg: 6 LPA"
                      maxLength="12"
                    />
                  </div>

                  <div>
                    <FieldError error={errors.deadline} />
                    <input
                      type="date"
                      name="deadline"
                      value={form.deadline}
                      onChange={handleChange}
                      min={today}
                      max={maxDate}
                    />
                  </div>
                </div>

                <div className="two-col">
                  <select name="status" value={form.status} onChange={handleChange}>
                    <option>Not Applied</option>
                    <option>Applied</option>
                    <option>Interview</option>
                    <option>Selected</option>
                    <option>Rejected</option>
                  </select>

                  <select name="priority" value={form.priority} onChange={handleChange}>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>

                <FieldError error={errors.round} />
                <input
                  name="round"
                  value={form.round}
                  onChange={handleChange}
                  placeholder="Current round Eg: Aptitude / HR"
                  maxLength="35"
                />

                <FieldError error={errors.notes} />
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Short notes / preparation plan"
                  maxLength="180"
                ></textarea>

                <div className="checklist-box">
                  <h4>
                    <FaClipboardCheck /> Preparation Checklist
                  </h4>

                  {[
                    ["resume", "Resume Ready"],
                    ["aptitude", "Aptitude Prepared"],
                    ["coding", "Coding Prepared"],
                    ["hr", "HR Answers Ready"],
                  ].map(([key, label]) => (
                    <label key={key} className="check-item">
                      <input
                        type="checkbox"
                        checked={form.checklist[key]}
                        onChange={() => handleChecklist(key)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>

                <div className="form-buttons">
                  <button type="submit" className="submit-btn">
                    <FaPlus /> {editId ? "Update Drive" : "Add Drive"}
                  </button>

                  {editId && (
                    <button type="button" onClick={resetForm} className="reset-btn">
                      <FaUndo /> Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          <div className="col-xl-8">
            <div className="glass-card">
              <div className="section-head">
                <h2>Drive Dashboard</h2>
                <p>Search, filter, update and monitor your placement progress.</p>
              </div>

              <div className="filter-bar">
                <div className="search-wrap">
                  <FaSearch />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search company or role..."
                  />
                </div>

                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                  <option>All</option>
                  <option>Not Applied</option>
                  <option>Applied</option>
                  <option>Interview</option>
                  <option>Selected</option>
                  <option>Rejected</option>
                </select>

                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                >
                  <option>All</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>

              <div className="drive-grid">
                {filteredDrives.length === 0 ? (
                  <div className="empty-box">No drives found. Add your first drive.</div>
                ) : (
                  filteredDrives.map((drive) => {
                    const left = daysLeft(drive.deadline);
                    const done = Object.values(drive.checklist).filter(Boolean).length;
                    const prepPercent = Math.round((done / 4) * 100);

                    return (
                      <div className="drive-card" key={drive.id}>
                        <div className="drive-top">
                          <div>
                            <h3>{drive.company}</h3>
                            <p>{drive.role}</p>
                          </div>

                          <span className={`status ${drive.status.replace(" ", "")}`}>
                            {drive.status}
                          </span>
                        </div>

                        <div className="drive-meta">
                          <span>{drive.salary || "Package not added"}</span>
                          <span>{drive.round || "Round not added"}</span>
                          <span className={`priority ${drive.priority}`}>
                            {drive.priority} Priority
                          </span>
                        </div>

                        <div className="deadline-box">
                          <FaCalendarAlt />
                          <div>
                            <strong>{drive.deadline}</strong>
                            <small
                              className={
                                left < 0 ? "danger" : left <= 3 ? "warning" : "success"
                              }
                            >
                              {left < 0
                                ? "Deadline expired"
                                : left === 0
                                ? "Deadline today"
                                : `${left} days left`}
                            </small>
                          </div>
                        </div>

                        <div className="prep">
                          <div className="prep-head">
                            <span>Preparation Checklist</span>
                            <b>{prepPercent}%</b>
                          </div>
                          <div className="prep-bar">
                            <div style={{ width: `${prepPercent}%` }}></div>
                          </div>
                        </div>

                        {drive.notes && <p className="notes">“{drive.notes}”</p>}

                        <div className="card-actions">
                          <button onClick={() => editDrive(drive)}>
                            <FaEdit /> Edit
                          </button>
                          <button onClick={() => deleteDrive(drive.id)}>
                            <FaTrash /> Delete
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function FieldError({ error }) {
  return error ? <small className="field-error">{error}</small> : null;
}

function StatCard({ icon, title, value }) {
  return (
    <div className="col-md-3 col-sm-6">
      <div className="stat-card">
        <div className="stat-icon">{icon}</div>
        <h3>{value}</h3>
        <p>{title}</p>
      </div>
    </div>
  );
}

export default App;