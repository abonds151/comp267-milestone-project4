"use client";

import React from "react";
import type { Student } from "@/types/student";

type StudentListProps = {
  students: Student[];
  isLoading: boolean;
  error: string;
  onEdit: (student: Student) => void;
  onDelete: (studentId: number) => Promise<void>;
};

export default function StudentList({
  students,
  isLoading,
  error,
  onEdit,
  onDelete
}: StudentListProps) {
  return (
    <section id="student-list" className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Database results</p>
          <h2>Student Records</h2>
        </div>

        <span className="record-count">
          {students.length} {students.length === 1 ? "student" : "students"}
        </span>
      </div>

      {isLoading && <p className="status-message">Loading students...</p>}
      {!isLoading && error && <p className="error-message">{error}</p>}

      {!isLoading && !error && students.length === 0 && (
        <div className="empty-state">
          <h3>No records yet</h3>
          <p>Use the form above to add the first student.</p>
        </div>
      )}

      {!isLoading && !error && students.length > 0 && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Major</th>
                <th>Year</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>
                    <strong>
                      {student.firstName} {student.lastName}
                    </strong>
                  </td>
                  <td>{student.email}</td>
                  <td>{student.major}</td>
                  <td>{student.year}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="edit-button"
                        type="button"
                        onClick={() => onEdit(student)}
                      >
                        Edit
                      </button>
                      <button
                        className="delete-button"
                        type="button"
                        onClick={() => void onDelete(student.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
