import { StudentFeeType } from "#db-client";

const appliedFeeTypes = new Set<StudentFeeType>([
  StudentFeeType.MONTHLY_TUITION_FEE,
  StudentFeeType.SESSION_FEE,
  StudentFeeType.ADMISSION_FEE,
  StudentFeeType.MONTHLY_ACADEMIC_EVALUATION_FEE,
  StudentFeeType.HALF_YEARLY_EXAM_FEE,
  StudentFeeType.ANNUAL_EXAM_FEE,
  StudentFeeType.ID_CARD_SHEET_SUGGESTION_SYLLABUS_FEE,
]);

export const isStudentFeeApplied = (feeType: StudentFeeType) =>
  appliedFeeTypes.has(feeType);
