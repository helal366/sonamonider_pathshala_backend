import { StatusCodes } from "http-status-codes";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction";
import { prisma } from "../../lib/prisma";
import { Prisma } from "#db-client";
import { userSelect } from "../../helperFunctions/selectData/data";

// ============================================================
// GET ALL USERS SERVICE LAYER
// ============================================================

const getAllUsers = async () => {
  const allUsers = await prisma.user.findMany({
    select: userSelect,
  });

  if (allUsers.length === 0) {
    throw new AppError(`No users found.`, StatusCodes.NOT_FOUND);
  }
  return allUsers;
};
// ============================================================
// GET ACTIVE USERS SERVICE LAYER
// ============================================================
const getActiveUsers = async () => {
  const activeUsers = await prisma.user.findMany({
    where: {
      active_status: "ACTIVE",
      is_deleted: false,
    },
    select: userSelect
  });
  if (activeUsers.length === 0) {
    throw new AppError(`No active users found.`, StatusCodes.NOT_FOUND);
  }
  return activeUsers;
};


// ============================================================
// GET INACTIVE USERS SERVICE LAYER
// ============================================================
const getInactiveUsers=async()=>{
    const inactiveUsers = await prisma.user.findMany({
    where: {
      active_status: "INACTIVE",
      is_deleted: false,
    },
    select: userSelect,
  });
  if (inactiveUsers.length === 0) {
    throw new AppError(`No inactive users found.`, StatusCodes.NOT_FOUND);
  }
  return inactiveUsers;
};


// ============================================================
// GET SOFT DELETED USERS SERVICE LAYER
// ============================================================
const getSoftDeletedUsers=async()=>{
    const softDeletedUsers = await prisma.user.findMany({
    where: {
      is_deleted: true,
    },
    select: userSelect,
  });
  if (softDeletedUsers.length === 0) {
    throw new AppError(`No deleted users found.`, StatusCodes.NOT_FOUND);
  }
  return softDeletedUsers;
}

// ============================================================
// GET SINGLE USER SERVICE LAYER
// ============================================================
const getSingleUser = async (id: string) => {
  const singleUser = await prisma.user.findUnique({
    where: { id },

    select: userSelect,
  });

  if (!singleUser) {
    throw new AppError("User not found.", StatusCodes.NOT_FOUND);
  }

  return singleUser;
};
// ============================================================
// GET ACADEMIC STAFFS SERVICE LAYER
// ============================================================
const getAllAcademicStaff = async () => {
  const academicStaffs = await prisma.user.findMany({
    where: {
      current_role: { 
        in: ["ACADEMIC", "TEACHER_ADMIN"]
      }
    },
    select:{
      id: true, 
      full_name: true,
      mobile_number: true,
      email: true,
      current_role: true,
      academic_staff_profile: {
        select: {
          id: true, 
        }
      }
    },
  });

  if (!academicStaffs) {
    throw new AppError("User not found.", StatusCodes.NOT_FOUND);
  }

  return academicStaffs;
};

export const userGetServices = {
  getAllUsers,
  getActiveUsers,
  getInactiveUsers,
  getSoftDeletedUsers,
  getSingleUser,
  getAllAcademicStaff
};
