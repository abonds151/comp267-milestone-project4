export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div>
        <p className="sidebar-label">NC A&amp;T · COMP 267</p>
        <h2>Student Manager</h2>
      </div>

      <nav aria-label="Main navigation">
        <a className="nav-link active" href="#dashboard">Dashboard</a>
        <a className="nav-link" href="#student-form">Add Student</a>
        <a className="nav-link" href="#student-list">Student Records</a>
      </nav>

      <p className="sidebar-footer">
        Milestone 4<br />
        Next.js · React · Prisma
      </p>
    </aside>
  );
}
