import { Prisma } from "#db-client";

export const parentDetails = {
  id: true,
  father_name: true,
  nid_no: true,
  occupation: true,
  job_title: true,
  educational_qualification: true,
  monthly_income: true,
  mobile_no_1: true,
  mobile_no_2: true,
  mobile_no_3: true,
};
export const addressDetails = {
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
};
export const studentSelect = {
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
        select: parentDetails,
      },
      mother_details: {
        select: parentDetails,
      },
      present_address: {
        select: addressDetails,
      },
      permanent_address: {
        select: addressDetails,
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
