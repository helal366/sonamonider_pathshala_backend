import { StatusCodes } from "http-status-codes";
import { TLoggedInUser } from "../../commonInterfaces/interfaces";
import { findPositionExistence } from "../../helperFunctions/cachedData/cache_positions";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction";
import {
  TCreateAcademicResultZodSchema,
  TUpdateAcademicResultField,
} from "./academicResult.zodValidation";
import { prisma } from "../../lib/prisma";
import { academicResultHelper } from "./academicResult.helperFunction";
import { Prisma } from "#db-client";

// =============================================
// CREATE ACADEMIC RESULT SERVICE LAYER
// =============================================
const createAcademicResult = async (
  payload: TCreateAcademicResultZodSchema,
  loggedInUser: TLoggedInUser,
) => {
  const cleanRole = payload.role_name.trim().toUpperCase();
  const cleanPosition = payload.position_name.trim().toUpperCase();

  // 2. Validate role-position relationship
  await findPositionExistence(cleanPosition);

  //   3. Prevent unexpected role "STUDENT"
  if (cleanRole === "STUDENT") {
    throw new AppError(
      `The provided role ${cleanRole} does not require any Academic Result record in this institute.`,
      StatusCodes.CONFLICT,
    );
  }
  // 4. Check role name to find the target field name
  let targetPrismaModel:
    | "managementStaff"
    | "academicStaff"
    | "governingBody"
    | undefined;
  let targetFieldName:
    | "management_staff"
    | "academic_staff"
    | "governing_body"
    | undefined;
  let auditEntityName:
    | "managementStaff"
    | "academicStaff"
    | "governingBody"
    | undefined;
  if (
    cleanRole === "MANAGEMENT" ||
    cleanRole === "ADMIN" ||
    cleanRole === "SUPER_ADMIN"
  ) {
    const managementStaff = await prisma.managementStaff.findFirst({
      where: {
        id: payload.required_id,
        current_role: cleanRole,
        current_position: {
          position_name: cleanPosition,
        },
      },
      select: {
        current_position: {
          select: { position_name: true },
        },
        current_role: true,
        academic_result: {
          select: { id: true },
        },
      },
    });
    if (!managementStaff) {
      throw new AppError(
        `Management staff with role ${cleanRole} and position ${cleanPosition} not found.`,
        StatusCodes.NOT_FOUND,
      );
    }
    if (managementStaff.academic_result && managementStaff.academic_result.id) {
      throw new AppError(
        `Academic result already exists.`,
        StatusCodes.BAD_REQUEST,
      );
    }
    targetPrismaModel = "managementStaff";
    targetFieldName = "management_staff";
    auditEntityName = "managementStaff";
  } else if (cleanRole === "ACADEMIC" || cleanRole === "TEACHER_ADMIN") {
    const academicStaff = await prisma.academicStaff.findFirst({
      where: {
        id: payload.required_id,
        current_role: cleanRole,
        current_position: {
          position_name: cleanPosition,
        },
      },
      select: {
        current_position: {
          select: { position_name: true },
        },
        current_role: true,
        academic_result: {
          select: { id: true },
        },
      },
    });
    if (!academicStaff) {
      throw new AppError(
        `Academic staff with role ${cleanRole} and position ${cleanPosition} not found.`,
        StatusCodes.NOT_FOUND,
      );
    }
    if (academicStaff.academic_result && academicStaff.academic_result.id) {
      throw new AppError(
        `Academic result already exists.`,
        StatusCodes.BAD_REQUEST,
      );
    }
    targetPrismaModel = "academicStaff";
    targetFieldName = "academic_staff";
    auditEntityName = "academicStaff";
  } else if (cleanRole === "GOVERNING_BODY") {
    const governingBody = await prisma.governingBody.findFirst({
      where: {
        id: payload.required_id,
        current_role: cleanRole,
        current_position: {
          position_name: cleanPosition,
        },
      },
      select: {
        current_position: {
          select: { position_name: true },
        },
        current_role: true,
        academic_result: {
          select: { id: true },
        },
      },
    });
    if (!governingBody) {
      throw new AppError(
        `Governing body with role ${cleanRole} and position ${cleanPosition} not found.`,
        StatusCodes.NOT_FOUND,
      );
    }
    if (governingBody.academic_result && governingBody.academic_result.id) {
      throw new AppError(
        `Academic result already exists.`,
        StatusCodes.BAD_REQUEST,
      );
    }
    targetPrismaModel = "governingBody";
    targetFieldName = "governing_body";
    auditEntityName = "governingBody";
  }

  if (!targetFieldName || !targetPrismaModel || !auditEntityName) {
    throw new AppError(`Invalid role.`, StatusCodes.BAD_REQUEST);
  }
  // 5. create payloadData for create academicResult
  const createPayloadData = academicResultHelper.createPayload(payload);

  // 6. dynamic existance check of the record
  const profileModelDelegate = prisma[targetPrismaModel] as any;
  const existingProfile = await profileModelDelegate.findUnique({
    where: { id: payload.required_id },
  });
  if (!existingProfile) {
    throw new AppError(
      `Profile record not found in ${auditEntityName} for ID: ${payload.required_id}`,
      StatusCodes.NOT_FOUND,
    );
  }
  return await prisma.$transaction(async (tx) => {
    // 7. create Academic Result
    const academicResult = await tx.academicResult.create({
      data: {
        ...createPayloadData,
        created_by: { connect: { id: loggedInUser.user_id } },
        [targetFieldName]: { connect: { id: payload.required_id } },
      },
    });

    await tx.auditLog.create({
      data: {
        entity_id: academicResult.id,
        entity_name:
          auditEntityName === "managementStaff"
            ? "managementStaff"
            : auditEntityName,
        action: "CREATE",
        changed_by: { connect: { id: loggedInUser.user_id } },
        old_value: Prisma.JsonNull,
        new_value: academicResult as unknown as Prisma.InputJsonValue,
      },
    });
    return academicResult;
  });
};

// =============================================
// DELETE ACADEMIC RESULT SERVICE LAYER
// =============================================
const deleteAcademicResult = async (
  academic_result_id: string,
  loggedInUser: TLoggedInUser,
) => {
  const academicResult = await prisma.academicResult.findUnique({
    where: { id: academic_result_id },
  });
  if (!academicResult) {
    throw new AppError(
      `Academic result record not found.`,
      StatusCodes.NOT_FOUND,
    );
  }
  return await prisma.$transaction(async (tx) => {
    const deleteAcademicResult = await tx.academicResult.delete({
      where: { id: academic_result_id },
    });
    await tx.auditLog.create({
      data: {
        entity_id: academic_result_id,
        entity_name: "academicResult",
        action: "DELETE",
        changed_by: { connect: { id: loggedInUser.user_id } },
        old_value: academicResult as unknown as Prisma.InputJsonValue,
        new_value: Prisma.JsonNull,
      },
    });
    return deleteAcademicResult;
  });
};

// =============================================
// UPDATE ACADEMIC RESULT FIELD SERVICE LAYER
// =============================================
const updateAcademicResultField = async (
  payload: Omit<TUpdateAcademicResultField, "academic_result_id">,
  loggedInUser: TLoggedInUser,
  academic_result_id: string,
) => {
  const { field, value } = payload;

  // 2. Check the existancce of the academic result id
  const existingAcademicResult = await prisma.academicResult.findUnique({
    where: { id: academic_result_id },
  });
  if (!existingAcademicResult) {
    throw new AppError(``, StatusCodes.NOT_FOUND);
  }

  // 3. update the field and create audit log with transaction
  return await prisma.$transaction(async (tx) => {
    // update field with value
    const updated = await tx.academicResult.update({
      where: { id: academic_result_id },
      data: {
        [field]: value,
      },
    });
    // create audit log
    await tx.auditLog.create({
      data: {
        entity_id: academic_result_id,
        entity_name: "academicResult",
        action: "UPDATE",
        changed_by: { connect: { id: loggedInUser.user_id } },
        old_value: {
          [field]:
            existingAcademicResult[
              field as keyof typeof existingAcademicResult
            ],
        },
        new_value: { [field]: updated[field as keyof typeof updated] },
      },
    });
    return updated;
  });
};

// ==========================================
// GET ALL ACADEMIC RESULTS SERVICE LAYER
// ==========================================
const getAllAcademicResults = async () => {
  // 1. get all academic results with person's basic info.
  const staffSheet = {
    current_role: true,
    current_position: { select: { position_name: true } },
    user_primary_data: {
      select: {
        full_name: true,
        mobile_number: true,
        email: true,
      },
    },
  };
  const academicResults = await prisma.academicResult.findMany({
    include: {
      management_staff: {
        select: staffSheet,
      },
      academic_staff: {
        select: staffSheet,
      },
      governing_body: {
        select: staffSheet,
      },
    },
    orderBy: { created_at: "desc" },
  });
  return academicResults;
};

// ================================================
// GET SINGLE ACADEMIC RESULT BY ID SERVICE LAYER
// ================================================
const getSingleAcademicResult = async (academic_result_id: string) => {
  // 1. get the single academic result
    const staffSheet = {
    current_role: true,
    current_position: { select: { position_name: true } },
    user_primary_data: {
      select: {
        full_name: true,
        mobile_number: true,
        email: true,
      },
    },
  };
  const singleAcademicResult = await prisma.academicResult.findUnique({
    where: { id: academic_result_id },
    include: {
      management_staff: {
        select: staffSheet,
      },
      academic_staff: {
        select: staffSheet,
      },
      governing_body: {
        select: staffSheet,
      },
    },
  });

  // 2. Throw a strict 404 error if the record is missing
  if (!singleAcademicResult) {
    throw new AppError(
      "Academic result record not found.",
      StatusCodes.NOT_FOUND,
    );
  }
  return singleAcademicResult;
};

// ==================================================
// GET ACADEMIC RESULT BY STAFF ID SERVICE LAYER
// ==================================================
const getAcademicResultByStaffId = async (
  staff_id: string,
  staff_role_name: string,
) => {
  const prismaTableName = academicResultHelper.findStaffTable(staff_role_name);
  const staffModel = (prisma as any)[prismaTableName];
  const staffData = await staffModel.findUnique({
    where: { id: staff_id },
    include: {
      academic_result: true,
    },
  });
  if (!staffData) {
    throw new AppError(
      `Staff or Governing Body data not found`,
      StatusCodes.NOT_FOUND,
    );
  }
  return staffData;
};
export const academicResultServices = {
  createAcademicResult,
  deleteAcademicResult,
  updateAcademicResultField,
  getAllAcademicResults,
  getSingleAcademicResult,
  getAcademicResultByStaffId,
};
