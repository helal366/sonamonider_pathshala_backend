import z4 from "zod/v4";
import {
  ADDRESS_UPDATE_FIELDS,
  AddressOwnerType,
  AddressType,
} from "./address.interface.js";

// ============================================================
// CREATE ADDRESS ZOD SCHEMA
// ============================================================
export const createAddressZodSchema = z4.object({
  required_id: z4
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Required ID is required."
          : "Invalid required ID.",
    })
    .trim()
    .min(1, "Required ID is required."),

  flat_no: z4.string().trim().optional(),
  house_no: z4.string().trim().optional(),
  house_name: z4.string().trim().optional(),
  plot_no: z4.string().trim().optional(),
  road_no: z4.string().trim().optional(),
  neighbourhood: z4.string().trim().optional(),
  region: z4.string().trim().optional(),
  village: z4.string().trim().optional(),
  post_code: z4.string().trim().optional(),
  //   post_code: z4.number().int().optional(),
  post_office: z4.string().trim().optional(),
  thana: z4
    .string({
      error: (issue) =>
        issue.input === undefined ? "Thana is required." : "Invalid thana.",
    })
    .trim()
    .min(2, "Thana is required."),

  district: z4
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "District is required."
          : "Invalid district.",
    })
    .trim()
    .min(2, "District is required."),

  country: z4.string().trim().default("Bangladesh"),

  owner_type: z4.enum(AddressOwnerType, "Invalid address owner type."),
  address_type: z4.enum(AddressType, "Invalid address type."),
});

export type TCreateAddressZodSchema = z4.infer<typeof createAddressZodSchema>;

// ============================================================
// DELETE COMPLETE ADDRESS ZOD SCHEMA
// ============================================================
export const deleteAddressZodSchema = z4.object({
  owner_type: z4.enum(AddressOwnerType, "Invalid address owner type."),
  address_type: z4.enum(AddressType, "Invalid address type."),
});

export type TDeleteAddressZodSchema = z4.infer<typeof deleteAddressZodSchema>;

// ============================================================
// UPDATE SINGLE ADDRESS FIELD ZOD SCHEMA
// ============================================================
export const updateAddressFieldZodSchema = z4.object({
  field: z4.enum(ADDRESS_UPDATE_FIELDS, "Invalid field name"),
  value: z4
    .string({
      error: (issue) =>
        issue.input === undefined ? "Value is required." : "Invalid value.",
    })
    .trim()
    .min(1, "Value cannot be empty.")
    .nullable(),

  owner_type: z4.enum(AddressOwnerType, "Invalid address owner type."),
  address_type: z4.enum(AddressType, "Invalid address type."),
});

export type TUpdateAddressFieldZodSchema = z4.infer<
  typeof updateAddressFieldZodSchema
>;

// ============================================================
// ADDRESS OWNER ID PARAMS ZOD SCHEMA
// ============================================================
export const addressOwnerIdParamsZodSchema = z4.object({
  required_id: z4.uuid("Invalid address owner ID."),
});
export type TAddressOwnerIdParamsZodSchema = z4.infer<
  typeof addressOwnerIdParamsZodSchema
>;

// ============================================================
// ADDRESS ID PARAMS ZOD SCHEMA
// ============================================================
export const addressIdParamsZodSchema = z4.object({
  address_id: z4.uuid("Invalid address ID."),
});
export type TAddressIdParamsZodSchema = z4.infer<
  typeof addressIdParamsZodSchema
>;

// ============================================================
// GET ADDRESS OWNER ZOD SCHEMA
// ============================================================
export const getAddressOwnerZodSchema = z4.object({
  owner_type: z4.enum(AddressOwnerType, "Invalid address owner type."),
});
export type TGetAddressOwnerZodSchema = z4.infer<
  typeof getAddressOwnerZodSchema
>;

// ============================================================
// UPDATE COMPLETE ADDRESS ZOD SCHEMA
// ============================================================
const optionalNullableAddressField = z4
  .string()
  .trim()
  .nullable()
  .optional();

export const updateAddressZodSchema = z4.object({
  owner_type: z4.enum(AddressOwnerType, "Invalid address owner type."),
  address_type: z4.enum(AddressType, "Invalid address type."),
  flat_no: optionalNullableAddressField,
  house_no: optionalNullableAddressField,
  house_name: optionalNullableAddressField,
  plot_no: optionalNullableAddressField,
  road_no: optionalNullableAddressField,
  neighbourhood: optionalNullableAddressField,
  region: optionalNullableAddressField,
  village: optionalNullableAddressField,
  post_code: optionalNullableAddressField,
  post_office: optionalNullableAddressField,
  thana: z4.string().trim().min(2, "Thana is required.").optional(),
  district: z4.string().trim().min(2, "District is required.").optional(),
  country: z4.string().trim().min(2, "Country is required.").optional(),
});

export type TUpdateAddressZodSchema = z4.infer<
  typeof updateAddressZodSchema
>;

export const addressZodSchema = {
  createAddressZodSchema,
  deleteAddressZodSchema,
  updateAddressFieldZodSchema,
  addressOwnerIdParamsZodSchema,
  addressIdParamsZodSchema,
  getAddressOwnerZodSchema,
  updateAddressZodSchema,
};
