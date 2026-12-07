import { Prisma } from "#db-client";

export const parentsDetailsSelect = {
  id: true,
  father_name: true, 
  father_nid_no: true, 
  father_occupation: true, 
  father_job_title: true, 
  father_educational_qualification: true, 
  father_monthly_income: true, 
  father_mobile_no_1: true, 
  father_mobile_no_2: true, 
  father_mobile_no_3: true, 
  mother_name: true, 
  mother_nid_no: true, 
  mother_occupation: true, 
  mother_job_title: true, 
  mother_educational_qualification: true, 
  mother_monthly_income: true, 
  mother_mobile_no_1: true, 
  mother_mobile_no_2: true, 
  mother_mobile_no_3: true, 
};

export const addressDetailsSelect = {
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
export const userSelect =  {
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
      parents_details: {
        select: parentsDetailsSelect
      },
      present_address: {
        select: addressDetailsSelect
      },
      permanent_address: {
        select: addressDetailsSelect
      },
    } satisfies Prisma.UserSelect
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
    select: userSelect,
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
