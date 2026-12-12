import { Prisma } from "#db-client";
import { StatusCodes } from "http-status-codes";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction.js";
import { prisma } from "../../lib/prisma.js";
import { TGetStudentsQueryZodSchema } from "./student.zodValidation.js";
import { studentSelect } from "../../helperFunctions/selectData/data.js";

const getStudents = async (filters: TGetStudentsQueryZodSchema) => {
  const { class_id } = filters;

  if (class_id) {
    const foundClass = await prisma.class.findUnique({
      where: { id: class_id },
      select: { id: true },
    });

    if (!foundClass) {
      throw new AppError("Class not found.", StatusCodes.NOT_FOUND);
    }
  }

  const where: Prisma.StudentWhereInput = {
    ...(class_id && { active_class_id: class_id }),
  };

  return prisma.student.findMany({
    where,
    select: studentSelect,
    orderBy: [{ user_primary_data: { full_name: "asc" } }, { id: "asc" }],
  });
};

const getStudentById = async (studentId: string) => {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: studentSelect,
  });

  if (!student) {
    throw new AppError("Student not found.", StatusCodes.NOT_FOUND);
  }

  return student;
};

export const studentGetServices = {
  getStudents,
  getStudentById,
};
