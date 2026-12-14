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
} satisfies Prisma.ParentsDetailsSelect;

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
export const userSelect = {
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
    select: parentsDetailsSelect,
  },
  present_address: {
    select: addressDetailsSelect,
  },
  permanent_address: {
    select: addressDetailsSelect,
  },
} satisfies Prisma.UserSelect;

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

export const subjectSelect = {
  id: true,
  general_subject_name: true,
  _count: {
    select: {
      class_routines: true,
    },
  },
} satisfies Prisma.GeneralSubjectSelect;

export const generalPeriodSelect = {
  id: true,
  general_period_name: true,
  start_time: true,
  end_time: true,
  _count : {
    select: {
      class_routines: true
    }
  }
} satisfies Prisma.GeneralPeriodSelect

export const routineSelect = {
  id: true,
  shift: true,
  class: {
    select: {
      id: true, 
      class_name: true
    }
  },
  general_period: {
    select: {
      id: true,
      general_period_name: true,
      start_time: true,
      end_time: true
    }
  },
  quranic_period: {
    select: {
      id: true,
      quranic_period_name: true,
      start_time: true,
      end_time: true
    }
  },
  arabic_period: {
    select: {
      id: true,
      arabic_period_name: true,
      start_time: true,
      end_time: true
    }
  },
  teachers: {
    select: {
      id: true,
      subject_for_subject_teacher: true,
      user_primary_data: {
        select: {
          id: true,
          full_name: true,
          mobile_number: true
        }
      }
    }
  },
  general_subjects: {
    select: {
      id: true,
      general_subject_name: true
    }
  },
  quranic_subjects: {
    select: {
      id: true,
      quranic_subject_name: true
    }
  },
  arabic_subjects: {
    select: {
      id: true,
      arabic_subject_name: true
    }
  },
} satisfies Prisma.ClassRoutineSelect;

export const academicStaffSelect = {
  id: true,
  current_role: true,
  subject_for_subject_teacher: true,
  grade_group_teacher_class_id: true,
  teaching_experience_year: true,
  teaching_experience_month: true,
  alternative_contact_no: true,
  extra_curricular_activities: true,
  current_position: {
    select: {
      id: true,
      position_name: true,
    },
  },
  grade_group_teacher_class: {
    select: {
      id: true,
      class_name: true,
    },
  },
  user_primary_data: {
    select: {
      id: true,
      full_name: true,
      gender: true,
      photo_url: true,
      mobile_number: true,
      email: true,
      active_status: true,
      is_deleted: true,
      joining_date: true,
    },
  },
  class_routines_as_teacher: {
    select: {
      class: {
        select: {
          id: true,
          class_name: true
        }
      },
      shift: true,
      general_period: {
        select: {
          id: true,
          general_period_name: true
        }
      },
      general_subjects: {
        select: {
          id: true,
          general_subject_name: true
        }
      },
      quranic_period: {
        select: {
          id: true,
          quranic_period_name: true
        }
      },
      quranic_subjects: {
        select: {
          id: true,
          quranic_subject_name: true
        }
      },
      arabic_period: {
        select: {
          id: true,
          arabic_period_name: true
        }
      },
      arabic_subjects: {
        select: {
          id: true,
          arabic_subject_name: true
        }
      },
    }
  }
} satisfies Prisma.AcademicStaffSelect;