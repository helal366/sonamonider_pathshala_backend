import { StatusCodes } from "http-status-codes";
import { EducationDegree, Prisma } from "#db-client";
import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction.js";

import {
  TConnectParentsDetailsZodSchema,
  TCreateParentsDetailsZodSchema,
  TUpdateParentsDetailsFieldPayload,
} from "./parentsDetails.zodValidation.js";
import { parentsDetailsSelect } from "../../helperFunctions/selectData/data.js";

// ======================================================
// CREATE PARENTS DETAILS SERVICE LAYER
// ======================================================

const createParentsDetails = async (
  payload: TCreateParentsDetailsZodSchema,
  loggedInUser: NonNullable<Express.Request["user"]>,
) => {
  const {
    user_id,
    father_name,
    father_nid_no,
    father_occupation,
    father_job_title,
    father_educational_qualification,
    father_monthly_income,
    father_mobile_no_1,
    father_mobile_no_2,
    father_mobile_no_3,
    mother_name,
    mother_nid_no,
    mother_occupation,
    mother_job_title,
    mother_educational_qualification,
    mother_monthly_income,
    mother_mobile_no_1,
    mother_mobile_no_2,
    mother_mobile_no_3,
  } = payload;

  const targetUser = await prisma.user.findUnique({
    where: {
      id: user_id,
    },
    select: {
      id: true,
      parents_details_id: true,
    },
  });

  if (!targetUser) {
    throw new AppError(
      "The provided user does not exist.",
      StatusCodes.NOT_FOUND,
    );
  }

  if (targetUser.parents_details_id) {
    throw new AppError(
      "Parents details already exist for this user.",
      StatusCodes.CONFLICT,
    );
  }

  const optionalDataPayload = {
    ...(father_nid_no !== undefined && { father_nid_no }),
    ...(father_occupation !== undefined && { father_occupation }),
    ...(father_job_title !== undefined && { father_job_title }),
    ...(father_educational_qualification !== undefined && {
      father_educational_qualification: father_educational_qualification as EducationDegree,
    }),
    ...(father_monthly_income !== undefined && { father_monthly_income }),
    ...(father_mobile_no_1 !== undefined && { father_mobile_no_1 }),
    ...(father_mobile_no_2 !== undefined && { father_mobile_no_2 }),
    ...(father_mobile_no_3 !== undefined && { father_mobile_no_3 }),

    ...(mother_nid_no !== undefined && { mother_nid_no }),
    ...(mother_occupation !== undefined && { mother_occupation }),
    ...(mother_job_title !== undefined && { mother_job_title }),
    ...(mother_educational_qualification !== undefined && {
      mother_educational_qualification: mother_educational_qualification as EducationDegree,
    }),
    ...(mother_monthly_income !== undefined && { mother_monthly_income }),
    ...(mother_mobile_no_1 !== undefined && { mother_mobile_no_1 }),
    ...(mother_mobile_no_2 !== undefined && { mother_mobile_no_2 }),
    ...(mother_mobile_no_3 !== undefined && { mother_mobile_no_3 }),
  };

  const result = await prisma.$transaction(
    async (transaction) => {
      // 1. Create ParentsDetails record
      const parentsDetails = await transaction.parentsDetails.create({
        data: {
          father_name,
          mother_name,
          ...optionalDataPayload,

          created_by: {
            connect: {
              id: loggedInUser.user_id,
            },
          },
        },
      });

      // Only link if no other concurrent request has linked details meanwhile.
      const linkResult = await transaction.user.updateMany({
        where: {
          id: user_id,
          parents_details_id: null,
        },
        data: {
          parents_details_id: parentsDetails.id,
        },
      });

      if (linkResult.count !== 1) {
        throw new AppError(
          "Parents details already exist for this user.",
          StatusCodes.CONFLICT,
        );
      }

      // 3. Create audit logs after the conditional link succeeds.
      await transaction.auditLog.createMany({
        data: [
          {
            entity_id: parentsDetails.id,
            entity_name: "parentsDetails",
            old_value: Prisma.JsonNull,
            new_value: {
              father_name,
              mother_name,
              ...optionalDataPayload,
            },
            action: "CREATE",
            changed_by_id: loggedInUser.user_id,
          },
          {
            entity_id: user_id,
            entity_name: "user",
            old_value: { parents_details_id: null },
            new_value: { parents_details_id: parentsDetails.id },
            action: "UPDATE",
            changed_by_id: loggedInUser.user_id,
          },
        ],
      });

      return parentsDetails;
    },
    {
      timeout: 10000,
    },
  );

  return result;
};

// ======================================================
// CONNECT PARENTS DETAILS SERVICE LAYER
// ======================================================
const connectParentsDetails = async (
  payload: TConnectParentsDetailsZodSchema,
  loggedInUser: NonNullable<Express.Request["user"]>,
) => {
  const { user_id, parents_details_id } = payload;

  const [targetUser, parentsDetails] = await Promise.all([
    prisma.user.findUnique({
      where: {
        id: user_id,
      },
      select: {
        id: true,
        full_name: true,
        parents_details_id: true,
      },
    }),

    prisma.parentsDetails.findUnique({
      where: {
        id: parents_details_id,
      },
      select: {
        id: true,
        father_name: true,
        mother_name: true,
      },
    }),
  ]);

  if (!targetUser) {
    throw new AppError(
      "The provided user does not exist.",
      StatusCodes.NOT_FOUND,
    );
  }

  if (!parentsDetails) {
    throw new AppError(
      "The provided parents details does not exist.",
      StatusCodes.NOT_FOUND,
    );
  }

  if (targetUser.parents_details_id) {
    throw new AppError(
      "This user already has parents details connected.",
      StatusCodes.CONFLICT,
    );
  }

  const result = await prisma.$transaction(async (transaction) => {
    // Only connect if no other concurrent request has linked details meanwhile.
    const linkResult = await transaction.user.updateMany({
      where: {
        id: user_id,
        parents_details_id: null,
      },
      data: {
        parents_details_id,
      },
    });

    if (linkResult.count !== 1) {
      throw new AppError(
        "This user already has parents details connected.",
        StatusCodes.CONFLICT,
      );
    }

    const updatedUser = await transaction.user.findUniqueOrThrow({
      where: {
        id: user_id,
      },
      select: {
        id: true,
        full_name: true,
        parents_details: {
          select: parentsDetailsSelect
        },
      },
    });

    // Track who updated the ParentsDetails record.
    await transaction.parentsDetails.update({
      where: {
        id: parents_details_id,
      },
      data: {
        updated_by: {
          connect: {
            id: loggedInUser.user_id,
          },
        },
      },
    });

    await transaction.auditLog.createMany({
      data: [
        {
          entity_id: user_id,
          entity_name: "user",
          old_value: { parents_details_id: null },
          new_value: { parents_details_id: parents_details_id },
          action: "UPDATE",
          changed_by_id: loggedInUser.user_id,
        },
        {
          entity_id: parents_details_id,
          entity_name: "parentsDetails",
          old_value: Prisma.JsonNull, // Represents connecting a new child user to this father
          new_value: {
            user_id: user_id,
            user_full_name: targetUser.full_name,
            father_name: parentsDetails.father_name,
            mother_name: parentsDetails.mother_name,
          },
          action: "UPDATE",
          changed_by_id: loggedInUser.user_id,
        },
      ],
    });
    return updatedUser;
  });

  return result;
};

// ======================================================
// UPDATE PARENTS DETAILS SINGLE FIELD SERVICE LAYER
// ======================================================
const updateParentsDetailsField = async (
  payload: TUpdateParentsDetailsFieldPayload,
  loggedInUser: NonNullable<Express.Request["user"]>,
  user_id: string,
) => {
  const { field, value } = payload;
  const targetUser = await prisma.user.findUnique({
    where: { id: user_id },
    select: {
      id: true,
      parents_details_id: true,
      parents_details: {
        select: parentsDetailsSelect,
      },
    },
  });

  if (!targetUser) {
    throw new AppError(
      "The provided user does not exist.",
      StatusCodes.NOT_FOUND,
    );
  }
  if (!targetUser.parents_details_id || !targetUser.parents_details) {
    throw new AppError(
      "Father details are not connected to this user.",
      StatusCodes.NOT_FOUND,
    );
  }

  const parentsDetailsId = targetUser.parents_details_id;
  const parentsDetails = targetUser.parents_details;

  return prisma.$transaction(async (transaction) => {
    const updated = await transaction.parentsDetails.update({
      where: { id: parentsDetailsId },
      data: {
        [field]: value,
        updated_by: { connect: { id: loggedInUser.user_id } },
      } as Prisma.ParentsDetailsUpdateInput,
    });

    await transaction.auditLog.create({
      data: {
        entity_id: parentsDetailsId,
        entity_name: "parentsDetails",
        old_value: { user_id, [field]: parentsDetails[field] },
        new_value: { user_id, [field]: value },
        action: "UPDATE",
        changed_by_id: loggedInUser.user_id,
      },
    });

    return updated;
  });
};

// ======================================================
// DISCONNECT PARENTS DETAILS SERVICE LAYER
// ======================================================
const disconnectParentsDetails = async (
  user_id: string,
  loggedInUser: NonNullable<Express.Request["user"]>,
) => {

  const targetUser = await prisma.user.findUnique({
    where: {
      id: user_id,
    },
    select: {
      id: true,
      full_name: true,
      parents_details_id: true,
      parents_details: {
        select: {
          id: true,
          father_name: true,
          mother_name: true,
        },
      },
    },
  });

  if (!targetUser) {
    throw new AppError(
      "The provided user does not exist.",
      StatusCodes.NOT_FOUND,
    );
  }

  if (!targetUser.parents_details_id || !targetUser.parents_details) {
    throw new AppError(
      "This user does not have parents details connected.",
      StatusCodes.NOT_FOUND,
    );
  }

  const parentsDetailsId = targetUser.parents_details_id;

  const result = await prisma.$transaction(
    async (transaction) => {
      // Count how many users are connected to this ParentsDetails
      const connectionCount = await transaction.user.count({
        where: {
          parents_details_id: parentsDetailsId,
        },
      });

      if (connectionCount === 0) {
        throw new AppError(
          "Parents details connection data is inconsistent.",
          StatusCodes.CONFLICT,
        );
      }

      // Disconnect ParentsDetails from the target user
      const updatedUser = await transaction.user.update({
        where: {
          id: user_id,
        },
        data: {
          parents_details: {
            disconnect: true,
          },
        },
        select: {
          id: true,
          full_name: true,
          parents_details_id: true,
        },
      });

      // If this was the only connection,
      // delete the FatherDetails record.
      if (connectionCount === 1) {
        await transaction.parentsDetails.delete({
          where: {
            id: parentsDetailsId,
          },
        });
      }

      // Create audit log
      await transaction.auditLog.createMany({
        data: [
          {
            entity_id: parentsDetailsId,
            entity_name: "parentsDetails",
            old_value: {
              user_id,
              parents_details_id: parentsDetailsId,
              father_name: targetUser.parents_details?.father_name,
              mother_name: targetUser.parents_details?.mother_name,
            },
            new_value: {
              user_id,
              parents_details_id: null,
              parents_details_deleted: connectionCount === 1,
            },
            action: connectionCount === 1 ? "DELETE" : "UPDATE",
            changed_by_id: loggedInUser.user_id,
          },
          {
            entity_id: user_id,
            entity_name: "user",
            old_value: { parents_details_id: parentsDetailsId },
            new_value: { parents_details_id: null },
            action: "UPDATE",
            changed_by_id: loggedInUser.user_id,
          },
        ],
      });

      return {
        user: updatedUser,
        parents_details_deleted: connectionCount === 1,
      };
    },
    {
      timeout: 15000,
    },
  );

  return result;
};

export const parentsDetailsServices = {
  createParentsDetails,
  connectParentsDetails,
  updateParentsDetailsField,
  disconnectParentsDetails,
};
