import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type StudentRequestBody = {
  firstName?: unknown;
  lastName?: unknown;
  email?: unknown;
  major?: unknown;
  year?: unknown;
};

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim();
  return cleaned.length > 0 ? cleaned : null;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);

    if (id === null) {
      return NextResponse.json(
        { error: "Invalid student ID." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as StudentRequestBody;
    const firstName = cleanText(body.firstName);
    const lastName = cleanText(body.lastName);
    const email = cleanText(body.email)?.toLowerCase() ?? null;
    const major = cleanText(body.major);
    const year = cleanText(body.year);

    if (!firstName || !lastName || !email || !major || !year) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({ where: { id } });

    if (!student) {
      return NextResponse.json(
        { error: "Student record not found." },
        { status: 404 }
      );
    }

    const emailOwner = await prisma.student.findUnique({ where: { email } });

    if (emailOwner && emailOwner.id !== id) {
      return NextResponse.json(
        { error: "Another student already uses this email." },
        { status: 409 }
      );
    }

    const updatedStudent = await prisma.student.update({
      where: { id },
      data: { firstName, lastName, email, major, year }
    });

    return NextResponse.json(updatedStudent);
  } catch (error) {
    console.error("PUT /api/students/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to update the student record." },
      { status: 500 }
    );
  }
}
// This should now complete the data for the student and update.
export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);

    if (id === null) {
      return NextResponse.json(
        { error: "Invalid student ID." },
        { status: 400 }
      );
    }
//prisma query to find the student by id and delete it if found, otherwise return a 404 error
    const student = await prisma.student.findUnique({ where: { id } });

    if (!student) {
      return NextResponse.json(
        { error: "Student record not found." },
        { status: 404 }
      );
    }

    await prisma.student.delete({ where: { id } });

    return NextResponse.json({
      message: "Student deleted successfully."
    });
  } catch (error) {
    console.error("DELETE /api/students/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to delete the student record." },
      { status: 500 }
    );
  }
}
