import { ExamType, ResultGrade } from "#db-client";
import z4 from "zod/v4";

const grade = (field: string) =>
  z4.enum(ResultGrade, {
    error: (issue) =>
      issue.input === undefined
        ? `${field} is required.`
        : `Invalid ${field} format.`,
  });

const examType = z4.enum(ExamType, {
  error: (issue) =>
    issue.input === undefined
      ? "Exam type is required."
      : "Invalid exam type format.",
});

const classHistoryId = z4.uuid({
  error: (issue) =>
    issue.input === undefined
      ? "Class history ID is required."
      : "Invalid class history ID format.",
});

const examSubjectId = z4.uuid({
  error: (issue) =>
    issue.input === undefined
      ? "Exam subject ID is required."
      : "Invalid exam subject ID format.",
});

const coCurricularActivitiesMarkFields = {
  exam_subject_id: examSubjectId,
  subject_grade: grade("Subject grade"),
  exam_type: examType,
  class_history_id: classHistoryId,
};

const createCoCurricularActivitiesMarkZodSchema = z4.object(
  coCurricularActivitiesMarkFields,
);
const updateCoCurricularActivitiesMarkZodSchema = z4.object(
  coCurricularActivitiesMarkFields,
);
const coCurricularActivitiesMarkIdParamsZodSchema = z4.object({
  co_curricular_activities_id: z4.uuid(
    "Invalid co-curricular activities mark ID format.",
  ),
});

const updateCoCurricularActivitiesMarkFieldZodSchema = z4.discriminatedUnion(
  "field",
  [
    z4.object({ field: z4.literal("exam_subject_id"), value: examSubjectId }),
    z4.object({
      field: z4.literal("subject_grade"),
      value: grade("Subject grade"),
    }),
    z4.object({ field: z4.literal("exam_type"), value: examType }),
    z4.object({
      field: z4.literal("class_history_id"),
      value: classHistoryId,
    }),
  ],
);

export type TCreateCoCurricularActivitiesMark = z4.infer<
  typeof createCoCurricularActivitiesMarkZodSchema
>;
export type TUpdateCoCurricularActivitiesMark = z4.infer<
  typeof updateCoCurricularActivitiesMarkZodSchema
>;
export type TUpdateCoCurricularActivitiesMarkField = z4.infer<
  typeof updateCoCurricularActivitiesMarkFieldZodSchema
>;

export const coCurricularActivitiesMarkZodSchema = {
  createCoCurricularActivitiesMarkZodSchema,
  updateCoCurricularActivitiesMarkZodSchema,
  updateCoCurricularActivitiesMarkFieldZodSchema,
  coCurricularActivitiesMarkIdParamsZodSchema,
};
