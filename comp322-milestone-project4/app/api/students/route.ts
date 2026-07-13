import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type StudentRequestBody = {
  firstName?: unknown;
  lastName?: unknown;
  email?: unknown;
  major?: unknown;
  year?: unknown;
};

function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim();
  return cleaned.length > 0 ? cleaned : null;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function GET() {
  try {
    const students = await prisma.student.findMany({
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }]
    });

    return NextResponse.json(students);
  } catch (error) {
    console.error("GET /api/students failed:", error);
    return NextResponse.json(
      { error: "Unable to retrieve student records." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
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

    const existingStudent = await prisma.student.findUnique({
      where: { email }
    });

    if (existingStudent) {
      return NextResponse.json(
        { error: "A student with this email already exists." },
        { status: 409 }
      );
    }

    const student = await prisma.student.create({
      data: { firstName, lastName, email, major, year }
    });

    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    console.error("POST /api/students failed:", error);
    return NextResponse.json(
      { error: "Unable to create the student record." },
      { status: 500 }
    );
  }
}
