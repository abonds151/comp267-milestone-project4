"use client";

import { FormEvent, useEffect, useState } from "react";
import type { Student, StudentFormData } from "@/types/student";

type StudentFormProps = {
  selectedStudent: Student | null;
  onSaved: () => Promise<void>;
  onCancelEdit: () => void;
};

const emptyForm: StudentFormData = {
  firstName: "",
  lastName: "",
  email: "",
  major: "",
  year: "Senior"
};

export default function StudentForm({
  selectedStudent,
  onSaved,
  onCancelEdit
}: StudentFormProps) {
  const [formData, setFormData] = useState<StudentFormData>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (selectedStudent) {
      setFormData({
        firstName: selectedStudent.firstName,
        lastName: selectedStudent.lastName,
        email: selectedStudent.email,
        major: selectedStudent.major,
        year: selectedStudent.year
      });
    } else {
      setFormData(emptyForm);
    }

    setFeedback(null);
  }, [selectedStudent]);

  function updateField(field: keyof StudentFormData, value: string) {
    setFormData((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    const editing = selectedStudent !== null;
    const endpoint = editing
      ? `/api/students/${selectedStudent.id}`
      : "/api/students";

    try {
      const response = await fetch(endpoint, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(result.error ?? "The student could not be saved.");
      }

      setFeedback({
        type: "success",
        text: editing
          ? "Student updated successfully."
          : "Student added successfully."
      });

      setFormData(emptyForm);
      onCancelEdit();
      await onSaved();
    } catch (error) {
      setFeedback({
        type: "error",
        text: error instanceof Error
          ? error.message
          : "An unexpected error occurred."
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCancel() {
    setFormData(emptyForm);
    setFeedback(null);
    onCancelEdit();
  }

  return (
    <section id="student-form" className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            {selectedStudent ? "Edit record" : "Create record"}
          </p>
          <h2>
            {selectedStudent ? "Update Student" : "Add a Student"}
          </h2>
        </div>
      </div>

      <form className="student-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="firstName">First name</label>
            <input
              id="firstName"
              value={formData.firstName}
              onChange={(event) =>
                updateField("firstName", event.target.value)
              }
              maxLength={50}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="lastName">Last name</label>
            <input
              id="lastName"
              value={formData.lastName}
              onChange={(event) =>
                updateField("lastName", event.target.value)
              }
              maxLength={50}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              value={formData.email}
              onChange={(event) =>
                updateField("email", event.target.value)
              }
              maxLength={100}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="major">Major</label>
            <input
              id="major"
              value={formData.major}
              onChange={(event) =>
                updateField("major", event.target.value)
              }
              maxLength={100}
              placeholder="Computer Science"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="year">Classification</label>
            <select
              id="year"
              value={formData.year}
              onChange={(event) => updateField("year", event.target.value)}
              required
            >
              <option>Freshman</option>
              <option>Sophomore</option>
              <option>Junior</option>
              <option>Senior</option>
              <option>Graduate</option>
            </select>
          </div>
        </div>

        {feedback && (
          <p className={
            feedback.type === "success"
              ? "success-message"
              : "error-message"
          }>
            {feedback.text}
          </p>
        )}

        <div className="form-actions">
          <button
            className="primary-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Saving..."
              : selectedStudent
                ? "Update Student"
                : "Add Student"}
          </button>

          {selectedStudent && (
            <button
              className="secondary-button"
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
