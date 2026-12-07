import { EducationDegree } from "#db-client";
import z4 from "zod/v4";

// ======================================================
// CREATE PARENTS DETAILS ZOD SCHEMA
// ======================================================
const createParentsDetailsZodSchema = z4.object({
  user_id: z4
    .string({
      error: (issue) =>
        issue.input === undefined ? "User ID is required." : "Invalid user ID.",
    })
    .trim(),

  father_name: z4
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Father name is required."
          : "Invalid father name.",
    })
    .trim()
    .min(2, "Father name is required"),

  mother_name: z4
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Mother name is required."
          : "Invalid mother name.",
    })
    .trim()
    .min(2, "Mother name is required"),

  father_nid_no: z4.string("Invalid national ID number format.").trim().optional(),
  mother_nid_no: z4.string("Invalid national ID number format.").trim().optional(),

  father_occupation: z4.string("Invalid occupation format.").trim().optional(),
  mother_occupation: z4.string("Invalid occupation format.").trim().optional(),

  father_job_title: z4.string("Invalid job title format.").trim().optional(),
  mother_job_title: z4.string("Invalid job title format.").trim().optional(),

  father_educational_qualification: z4
    .enum(EducationDegree, "Invalid educational qualification format.")
    .optional(),
  mother_educational_qualification: z4
    .enum(EducationDegree, "Invalid educational qualification format.")
    .optional(),

  father_monthly_income: z4
    .string("Invalid monthly income text format.")
    .trim()
    .optional(),
  mother_monthly_income: z4
    .string("Invalid monthly income text format.")
    .trim()
    .optional(),

  father_mobile_no_1: z4
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Mobile number is required."
          : "Invalid mobile number format.",
    })
    .trim()
    .length(
      11,
      "Mobile number must be 11 digit Bangladeshi number start with 01",
    )
    .regex(/^01\d{9}$/, "Invalid Bangladeshi mobile number.")
    .optional(),
  mother_mobile_no_1: z4
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Mobile number is required."
          : "Invalid mobile number format.",
    })
    .trim()
    .length(
      11,
      "Mobile number must be 11 digit Bangladeshi number start with 01",
    )
    .regex(/^01\d{9}$/, "Invalid Bangladeshi mobile number.")
    .optional(),

  father_mobile_no_2: z4
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Mobile number is required."
          : "Invalid mobile number format.",
    })
    .trim()
    .length(
      11,
      "Mobile number must be 11 digit Bangladeshi number start with 01",
    )
    .regex(/^01\d{9}$/, "Invalid Bangladeshi mobile number.")
    .optional(),

  mother_mobile_no_2: z4
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Mobile number is required."
          : "Invalid mobile number format.",
    })
    .trim()
    .length(
      11,
      "Mobile number must be 11 digit Bangladeshi number start with 01",
    )
    .regex(/^01\d{9}$/, "Invalid Bangladeshi mobile number.")
    .optional(),

  father_mobile_no_3: z4
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Mobile number is required."
          : "Invalid mobile number format.",
    })
    .trim()
    .length(
      11,
      "Mobile number must be 11 digit Bangladeshi number start with 01",
    )
    .regex(/^01\d{9}$/, "Invalid Bangladeshi mobile number.")
    .optional(),
  mother_mobile_no_3: z4
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Mobile number is required."
          : "Invalid mobile number format.",
    })
    .trim()
    .length(
      11,
      "Mobile number must be 11 digit Bangladeshi number start with 01",
    )
    .regex(/^01\d{9}$/, "Invalid Bangladeshi mobile number.")
    .optional(),
});

export type TCreateParentsDetailsZodSchema = z4.infer<
  typeof createParentsDetailsZodSchema
>;

// ======================================================
// CONNECT PARENTS DETAILS ZOD SCHEMA
// ======================================================
const connectParentsDetailsZodSchema = z4.object({
  user_id:z4.uuid("Invalid user ID."),
  parents_details_id: z4.uuid("Invalid Parents details ID."),
});

export type TConnectParentsDetailsZodSchema = z4.infer<
  typeof connectParentsDetailsZodSchema
>;

// ======================================================
// DELETE/DISCONNECT PARENTS DETAILS ZOD SCHEMA
// ======================================================
const disconnectParentsDetailsZodSchema = z4.object({
  id: z4.uuid("Invalid user ID."),
});

export type TDisconnectParentsDetailsZodSchema = z4.infer<
  typeof disconnectParentsDetailsZodSchema
>;

// ======================================================
// UPDATE PARENTS NAME ZOD SCHEMA
// ======================================================

const updateParentsDetailsFieldZodSchema = z4.discriminatedUnion("field", [
  z4.object({
    field: z4.literal("father_name"),
    value: z4.string().trim().min(2, "Father name is required."),
  }),
  z4.object({
    field: z4.literal("mother_name"),
    value: z4.string().trim().min(2, "Mother name is required."),
  }),
  ...(["father_nid_no", "father_occupation", "father_job_title", "father_monthly_income", "mother_nid_no", "mother_occupation", "mother_job_title", "mother_monthly_income"] as const).map(
    (field) =>
      z4.object({
        field: z4.literal(field),
        value: z4.string().trim().nullable(),
      }),
  ),
  z4.object({
    field: z4.literal("father_educational_qualification"),
    value: z4.enum(EducationDegree).nullable(),
  }),
  z4.object({
    field: z4.literal("mother_educational_qualification"),
    value: z4.enum(EducationDegree).nullable(),
  }),
  ...(["father_mobile_no_1", "father_mobile_no_2", "father_mobile_no_3", "mother_mobile_no_1", "mother_mobile_no_2", "mother_mobile_no_3"] as const).map((field) =>
    z4.object({
      field: z4.literal(field),
      value: z4
        .string()
        .trim()
        .length(
          11,
          "Mobile number must be 11 digit Bangladeshi number start with 01",
        )
        .regex(/^01\d{9}$/, "Invalid Bangladeshi mobile number.")
        .nullable(),
    }),
  ),
]);

export type TUpdateParentsDetailsFieldPayload = z4.infer<
  typeof updateParentsDetailsFieldZodSchema
>;

// ======================================================
// PARENTS DETAILS USER ID PARAMS ZOD SCHEMA
// ======================================================
const parentsDetailsUserIdParamsZodSchema = z4.object({
  id: z4.uuid("Invalid user ID."),
});
export type TParentsDetailsUserIdParamsZodSchema = z4.infer<
  typeof parentsDetailsUserIdParamsZodSchema
>;

export const parentsDetailsZodSchema = {
  createParentsDetailsZodSchema,
  connectParentsDetailsZodSchema,
  disconnectParentsDetailsZodSchema,
  updateParentsDetailsFieldZodSchema,
  parentsDetailsUserIdParamsZodSchema,
};
