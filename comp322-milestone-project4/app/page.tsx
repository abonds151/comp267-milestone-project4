"use client";

import { useCallback, useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import StudentForm from "@/components/StudentForm";
import StudentList from "@/components/StudentList";
import type { Student } from "@/types/student";

export default function HomePage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] =
    useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStudents = useCallback(async () => {
    setError("");

    try {
      const response = await fetch("/api/students", {
        cache: "no-store"
      });

      const result = (await response.json()) as
        | Student[]
        | { error?: string };

      if (!response.ok) {
        const errorResult = result as { error?: string };
        throw new Error(
          errorResult.error ?? "Unable to load student records."
        );
      }

      setStudents(result as Student[]);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  async function deleteStudent(studentId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    setError("");

    try {
      const response = await fetch(`/api/students/${studentId}`, {
        method: "DELETE"
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(result.error ?? "Unable to delete the student.");
      }

      if (selectedStudent?.id === studentId) {
        setSelectedStudent(null);
      }

      await loadStudents();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred."
      );
    }
  }

  function editStudent(student: Student) {
    setSelectedStudent(student);
    document.getElementById("student-form")?.scrollIntoView({
      behavior: "smooth"
    });
  }

  return (
    <div className="application-shell">
      <Sidebar />

      <main id="dashboard" className="main-content">
        <header className="hero">
          <p className="eyebrow">COMP 267 · Milestone 4</p>
          <h1>Student Database Dashboard</h1>
          <p>
            A modern full-stack database application built with
            Next.js, React, TypeScript, Prisma ORM, and SQLite.
          </p>
        </header>

        <section className="summary-grid" aria-label="Project summary">
          <article className="summary-card">
            <p>Total student records</p>
            <strong>{students.length}</strong>
          </article>
          <article className="summary-card">
            <p>Frontend framework</p>
            <strong>Next.js</strong>
          </article>
          <article className="summary-card">
            <p>Database layer</p>
            <strong>Prisma</strong>
          </article>
        </section>

        <StudentForm
          selectedStudent={selectedStudent}
          onSaved={loadStudents}
          onCancelEdit={() => setSelectedStudent(null)}
        />

        <StudentList
          students={students}
          isLoading={isLoading}
          error={error}
          onEdit={editStudent}
          onDelete={deleteStudent}
        />
      </main>
    </div>
  );
}
