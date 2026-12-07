import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync.js";
import { helperFunctions } from "../../helperFunctions/helpers/helperFunctions.js";
import { studentServices } from "./student.service.js";
import { studentGetServices } from "./student.getService.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { StatusCodes } from "http-status-codes";
import {
  TGetStudentsQueryZodSchema,
  TOldStudentAdmissionParamsZodSchema,
  TOldStudentAdmissionZodSchema,
  TStudentDeactivateZodSchema,
  TStudentIdParamsZodSchema,
  TStudentReadmissionParamsZodSchema,
  TStudentReadmissionZodSchema,
} from "./student.zodValidation.js";

// ========================================================
// GET STUDENTS CONTROLLERS
// ========================================================
const getStudents = catchAsync(
  async (
    req: Request<
      Record<string, never>,
      unknown,
      unknown,
      TGetStudentsQueryZodSchema
    >,
    res: Response,
  ) => {
    helperFunctions.requiredUser(req);
    const result = await studentGetServices.getStudents(req.query);
    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: "Students retrieved successfully.",
      data: result,
    });
  },
);

const getStudentById = catchAsync(
  async (req: Request<TStudentIdParamsZodSchema>, res: Response) => {
    helperFunctions.requiredUser(req);
    const result = await studentGetServices.getStudentById(
      req.params.student_id,
    );
    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: "Student retrieved successfully.",
      data: result,
    });
  },
);

// ========================================================
// STUDENT READMISSION CONTROLLER
// ========================================================
const studentReadmission = catchAsync(async (req: Request, res: Response) => {
  const payload: TStudentReadmissionZodSchema = req.body;
  const {student_id} = req.params as unknown as TStudentReadmissionParamsZodSchema
  const loggedInUser = helperFunctions.requiredUser(req);

  const result = await studentServices.studentReadmission(
    payload,
    loggedInUser,
    student_id
  );

  sendResponse(res, {
    success: true,
    statusCode: StatusCodes.OK,
    message:
      "Student readmitted and promoted successfully for the new academic year.",
    data: result,
  });
});

// ========================================================
// STUDENT DEACTIVATE CONTROLLER
// ========================================================
const deactivateNotReadmittedStudents = catchAsync(
  async (req: Request, res: Response) => {
    const loggedInUser = helperFunctions.requiredUser(req);
    const payload: TStudentDeactivateZodSchema = req.body;
    const result = await studentServices.deactivateNotReadmittedStudents(
      loggedInUser, payload
    );

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: `${result.deactivated_count} student account(s) deactivated because their enrollment period has ended.`,
      data: result,
    });
  },
);

// ========================================================
// OLD STUDENT ADMISSION CONTROLLER
// ========================================================
const oldStudentAdmission = catchAsync(async (req: Request, res: Response) => {
      const loggedInUser = helperFunctions.requiredUser(req);
      const {student_id} = req.params as unknown as TOldStudentAdmissionParamsZodSchema;
    const payload: TOldStudentAdmissionZodSchema = req.body;
    const result = await studentServices.oldStudentAdmission(
      loggedInUser, payload, student_id
    );

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: `Student admission successful.`,
      data: result
    })
})

// ========================================================
// ADD RESPONSIBLE TEACHER CONTROLLER
// ========================================================
const addResponsibleTeacher = catchAsync(
  async (req: Request, res: Response) => {
    const loggedInUser = helperFunctions.requiredUser(req);
    const payload = req.body;
    const result = await studentServices.addResponsibleTeacher(
      payload,
      loggedInUser,
    );
    const bothEmailsSent =
      result.student_email_sent && result.teacher_email_sent;
    const neitherEmailSent =
      !result.student_email_sent && !result.teacher_email_sent;
    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: bothEmailsSent
        ? "Responsible teacher added successfully. Both notification emails were sent."
        : neitherEmailSent
          ? "Responsible teacher added successfully, but neither notification email could be sent."
          : `Responsible teacher added successfully, but the ${
              result.student_email_sent ? "teacher" : "student"
            } notification email could not be sent.`,
      data: result,
    });
  },
);

// ========================================================
// DISCONNECT RESPONSIBLE TEACHER CONTROLLER
// ========================================================
const disconnectResponsibleTeacher = catchAsync(
  async (req: Request, res: Response) => {
    const loggedInUser = helperFunctions.requiredUser(req);
    const result = await studentServices.disconnectResponsibleTeacher(
      req.body,
      loggedInUser,
    );
    const bothEmailsSent =
      result.student_email_sent && result.teacher_email_sent;
    const neitherEmailSent =
      !result.student_email_sent && !result.teacher_email_sent;

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: bothEmailsSent
        ? "Responsible teacher disconnected successfully. Both notification emails were sent."
        : neitherEmailSent
          ? "Responsible teacher disconnected successfully, but neither notification email could be sent."
          : `Responsible teacher disconnected successfully, but the ${
              result.student_email_sent ? "teacher" : "student"
            } notification email could not be sent.`,
      data: result,
    });
  },
);

export const studentController = {
  getStudents,
  getStudentById,
  studentReadmission,
  deactivateNotReadmittedStudents,
  oldStudentAdmission,
  addResponsibleTeacher,
  disconnectResponsibleTeacher,
};
