import { Prisma } from "#db-client";
import { StatusCodes } from "http-status-codes";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction.js";
import { prisma } from "../../lib/prisma.js";
import { TGetStudentsQueryZodSchema } from "./student.zodValidation.js";

const parentDetails = {
        id: true,
        nid_no: true,
        occupation: true,
        job_title: true,
        educational_qualification: true,
        monthly_income: true,
        mobile_no_1: true,
        mobile_no_2: true,
        mobile_no_3: true,
        }
const addressDetails = {
  id: true,   
  flat_no: true, 
  house_no: true, 
  house_name: true, 
  plot_no: true, 
  road_no: true, 
  neighbourhood: true, 
  region: true, 
  village: true, 
  post_code: true, 
  post_office: true, 
  thana: true, 
  district: true, 
  country: true, 
}
const studentSelect = {
  id: true,
  active_class_id: true,
  current_role: true,
  current_position_id: true,
  user_id: true,
  responsible_teacher_id: true,
  created_at: true,
  updated_at: true,
  active_class: {
    select: {
      id: true,
      class_name: true,
      is_active_class: true,
    },
  },
  current_position: {
    select: {
      id: true,
      position_name: true,
    },
  },
  user_primary_data: {
    select: {
      id: true,
      full_name: true,
      gender: true,
      blood_group: true,
      date_of_birth: true,
      height_in_cm: true,
      weight_in_kg: true,
      religion: true,
      nationality: true,
      birth_certificate_number: true,
      nid_number: true,
      photo_url: true,
      mobile_number: true,
      is_mobile_verified: true,
      email: true,
      is_email_verified: true,
      user_name: true,
      active_status: true,
      is_deleted: true,
      joining_date: true,
      father_details: {
        select: {...parentDetails, father_name: true, }
      },
      mother_details: {
        select: {...parentDetails,  mother_name: true,}
      },
      present_address: {
        select: addressDetails
      },
      permanent_address: {
        select: addressDetails
      },
    },
  },
  responsible_teacher: {
    select: {
      id: true,
      user_primary_data: {
        select: {
          id: true,
          full_name: true,
          mobile_number: true,
          email: true,
        },
      },
    },
  },
} satisfies Prisma.StudentSelect;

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
