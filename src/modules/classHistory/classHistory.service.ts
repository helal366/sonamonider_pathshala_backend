import { Prisma } from "#db-client";
import { StatusCodes } from "http-status-codes";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction.js";
import { prisma } from "../../lib/prisma.js";
import { TClassHistoryFilterQueryZodSchema } from "./classHistory.zodValidation.js";

const classHistorySelect = {
  id: true,
  start_date: true,
  end_date: true,
  roll_number: true,
  shift: true,
  section: true,
  version: true,
  department: true,
  student: {
    select: {
      id: true,
      user_primary_data: {
        select: {
          full_name: true,
          mobile_number: true,
          email: true,
        },
      },
    },
  },
  class: { select: { id: true, class_name: true } },
  academic_year: { select: { id: true, academic_year_name: true } },
  quranic_subject: { select: { id: true, quranic_subject_name: true } },
  class_history_quranic_periods: {
    select: {
      id: true,
      class_history_id: true,
      quranic_period: {
        select: {
          id: true,
          quranic_period_name: true,
          start_time: true,
          end_time: true,
        },
      },
    },
  },
} satisfies Prisma.ClassHistorySelect;

const orderBy = [
  { academic_year: { academic_year_name: "desc" } },
  { start_date: "desc" },
  { id: "asc" },
] satisfies Prisma.ClassHistoryOrderByWithRelationInput[];

const getAllClassHistories = async (
  filters: TClassHistoryFilterQueryZodSchema,
) => {
  const { student_id, class_id, academic_year_id } = filters;
  const [student, foundClass, academicYear] = await Promise.all([
    student_id
      ? prisma.student.findUnique({
          where: { id: student_id },
          select: { id: true },
        })
      : null,
    class_id
      ? prisma.class.findUnique({
          where: { id: class_id },
          select: { id: true },
        })
      : null,
    academic_year_id
      ? prisma.academicYear.findUnique({
          where: { id: academic_year_id },
          select: { id: true },
        })
      : null,
  ]);

  if (student_id && !student) {
    throw new AppError("Student not found.", StatusCodes.NOT_FOUND);
  }
  if (class_id && !foundClass) {
    throw new AppError("Class not found.", StatusCodes.NOT_FOUND);
  }
  if (academic_year_id && !academicYear) {
    throw new AppError("Academic year not found.", StatusCodes.NOT_FOUND);
  }

  const where: Prisma.ClassHistoryWhereInput = {
    ...(student_id && { student_id }),
    ...(class_id && { class_id }),
    ...(academic_year_id && { academic_year_id }),
  };

  return prisma.classHistory.findMany({
    where,
    select: classHistorySelect,
    orderBy,
  });
};

const getClassHistoryById = async (id: string) => {
  const history = await prisma.classHistory.findUnique({
    where: { id },
    select: classHistorySelect,
  });

  if (!history) {
    throw new AppError("Class history not found.", StatusCodes.NOT_FOUND);
  }

  return history;
};


export const classHistoryServices = {
  getAllClassHistories,
  getClassHistoryById,
};
