import { Prisma } from "#db-client";
import { StatusCodes } from "http-status-codes";
import { TLoggedInUser } from "../../commonInterfaces/interfaces";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction";
import { prisma } from "../../lib/prisma";
import { TCreateClassZodSchema } from "./class.zodValidation";
import { IUpdateClassField } from "./class.interface";
import { toAuditJson } from "../../helperFunctions/helpers/helperFunctions";

// =============================================
// CREATE CLASS NAME SERVICE LAYER
// =============================================
const createClassName = async (
  payload: TCreateClassZodSchema,
  loggedInUser: TLoggedInUser,
) => {
  const { class_name } = payload;
  const cleanClassName = class_name.trim().toUpperCase();
  return await prisma.$transaction(async (tx) => {
    const existingClass = await tx.class.findUnique({
      where: { class_name: cleanClassName },
    });
    if (existingClass) {
      throw new AppError(
        `Provided class ${class_name} already exists `,
        StatusCodes.CONFLICT,
      );
    }
    const createdNewClass = await tx.class.create({
      data: {
        class_name: cleanClassName,
        created_by: {
          connect: { id: loggedInUser.user_id },
        },
      },
      select: {
        id: true,
        class_name: true,
        is_active_class: true,
      },
    });

    await tx.auditLog.create({
      data: {
        entity_id: createdNewClass.id,
        entity_name: "class",
        action: "CREATE",
        changed_by: { connect: { id: loggedInUser.user_id } },
        old_value: Prisma.JsonNull,
        new_value: toAuditJson(createdNewClass),
      },
    });
    return createdNewClass;
  });
};

// =============================================
// DELETE CLASS NAME SERVICE LAYER
// =============================================
const deleteClassName = async (
  class_id: string,
  loggedInUser: TLoggedInUser,
) => {
  return await prisma.$transaction(async (tx) => {
    const existingClass = await tx.class.findUnique({
      where: { id: class_id },
    });
    if (!existingClass) {
      throw new AppError(`Provided class not found.`, StatusCodes.NOT_FOUND);
    }
    const routineCount = await tx.classRoutine.count({
      where: { class: { some: { id: class_id } } },
    });
    if (routineCount > 0) {
      throw new AppError(
        "Cannot delete a class that is assigned to class routines.",
        StatusCodes.CONFLICT,
      );
    }

    const deleteClassData = await tx.class.delete({
      where: { id: class_id },
      select: {
        id: true,
        class_name: true,
        is_active_class: true,
      },
    });
    await tx.auditLog.create({
      data: {
        entity_id: class_id,
        entity_name: "class",
        changed_by: { connect: { id: loggedInUser.user_id } },
        action: "DELETE",
        old_value: toAuditJson(existingClass),
        new_value: Prisma.JsonNull,
      },
    });
    return deleteClassData;
  });
};

// =============================================
// UPDATE CLASS FIELD SERVICE LAYER
// =============================================
const updateClassField = async (
  updatePayload: IUpdateClassField,
  loggedInUser: TLoggedInUser,
) => {
  const { class_id, field, value } = updatePayload;
  return await prisma.$transaction(async (tx) => {
    const existingClass = await tx.class.findUnique({
      where: { id: class_id },
    });
    if (!existingClass) {
      throw new AppError(`Provided class not found.`, StatusCodes.NOT_FOUND);
    }

    const updated = await tx.class.update({
      where: { id: class_id },
      data: {
        [field]: value,
        updated_by: { connect: { id: loggedInUser.user_id } },
      },
      select: {
        id: true,
        class_name: true,
        is_active_class: true,
      },
    });

    await tx.auditLog.create({
      data: {
        entity_id: class_id,
        entity_name: "class",
        action: "UPDATE",
        changed_by: { connect: { id: loggedInUser.user_id } },
        old_value: {
          [field]: existingClass[field as keyof typeof existingClass],
        } as Prisma.InputJsonValue,
        new_value: { [field]: value } as Prisma.InputJsonValue,
      },
    });
    return updated;
  });
};

// =============================================
// GET ALL CLASS NAME SERVICE LAYER
// =============================================
const getAllClassNames = async () => {
  const classes = await prisma.class.findMany({
    select: {
      id: true,
      class_name: true,
      is_active_class: true,
    },
  });
  return classes;
};

// =============================================
// GET SINGLE CLASS NAME SERVICE LAYER
// =============================================
const getSingleClassByClassId = async (class_id: string) => {
  const classById = await prisma.class.findUnique({
    where: { id: class_id },
    select: {
      id: true,
      class_name: true,
      is_active_class: true,
      grade_group_teacher: {
        select: {
          user_primary_data: {
            select: {
              full_name: true,
              mobile_number: true,
              current_role: true,
              current_position: {
                select: {
                  position_name: true,
                },
              },
            },
          },
        },
      },
      book_list: {
        where: {
          isBookActive: true,
        },
        select: {
          book_name: true,
          publisher: true,
          section: true,
          version: true,
          department: true,
                    class: {
            select: {
              class_name: true,
            },
          },
        }
      },
      exam_Subjects: {
        select: {
          id: true,
          exam_subject_name: true
        }
      }
    },
  });
  if (!classById) {
    throw new AppError(`The class does not found.`, StatusCodes.NOT_FOUND);
  }
  return classById;
};
export const classServices = {
  createClassName,
  deleteClassName,
  updateClassField,
  getAllClassNames,
  getSingleClassByClassId,
};
