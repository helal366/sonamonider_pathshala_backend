import z4 from "zod/v4";

const classHistoryIdParamsZodSchema = z4.object({
  id: z4.uuid("Invalid class history ID."),
});

export type TClassHistoryIdParamsZodSchema = z4.infer<
  typeof classHistoryIdParamsZodSchema
>;



// ===========================================================================
// CLASS HISTORY QUERY WITH STUDENT ID, CLASS ID, ACADEMIC YEAR ID
// ===========================================================================
const classHistoryFilterQueryZodSchema = z4.object({
  student_id: z4.uuid("Invalid student ID.").optional(),
  class_id: z4.uuid("Invalid class ID.").optional(),
  academic_year_id: z4.uuid("Invalid academic year ID.").optional(),
});

export type TClassHistoryFilterQueryZodSchema = z4.infer<
  typeof classHistoryFilterQueryZodSchema
>;

export const classHistoryZodSchema = {
  classHistoryIdParamsZodSchema,
  classHistoryFilterQueryZodSchema,
};
