import {
  ExamSubjectType,
  ExamType,
  Prisma,
  ResultGrade,
} from "#db-client";
import { StatusCodes } from "http-status-codes";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction.js";
import { prisma } from "../../lib/prisma.js";
import type { TLoggedInUser } from "../../commonInterfaces/interfaces.js";
import {
  TCreateCoCurricularActivitiesMark,
  TUpdateCoCurricularActivitiesMark,
  TUpdateCoCurricularActivitiesMarkField,
} from "./coCurricularActivitiesMark.zodValidation.js";
import { toAuditJson } from "../../helperFunctions/helpers/helperFunctions.js";

const entityName = "coCurricularActivitiesMark";

const ensureClassHistoryAvailable = async (
  transaction: Prisma.TransactionClient,
  classHistoryId: string,
  examSubjectId: string,
  examType: ExamType,
  markId?: string,
) => {
  const [history, examSubject] = await Promise.all([
    transaction.classHistory.findUnique({
      where: { id: classHistoryId },
      select: {
        id: true,
        class_id: true,
        section: true,
        version: true,
        department: true,
      },
    }),
    transaction.examSubject.findUnique({
      where: { id: examSubjectId },
      select: {
        id: true,
        class_id: true,
        section: true,
        version: true,
        department: true,
        exam_subject_type: true,
      },
    }),
  ]);
  if (!history) {
    throw new AppError("Class history not found.", StatusCodes.NOT_FOUND);
  }
  if (!examSubject) {
    throw new AppError("Exam subject not found.", StatusCodes.NOT_FOUND);
  }
  if (
    examSubject.exam_subject_type !==
      ExamSubjectType.CO_CURRICULAR_ACTIVITIES ||
    examSubject.class_id !== history.class_id ||
    examSubject.section !== history.section ||
    examSubject.version !== history.version ||
    examSubject.department !== history.department
  ) {
    throw new AppError(
      "Exam subject does not belong to this class history or mark category.",
      StatusCodes.BAD_REQUEST,
    );
  }
  const duplicate = await transaction.coCurricularActivitiesMark.findFirst({
    where: {
      class_history_id: classHistoryId,
      exam_subject_id: examSubjectId,
      exam_type: examType,
      ...(markId && { id: { not: markId } }),
    },
    select: { id: true },
  });
  if (duplicate) {
    throw new AppError(
      "A co-curricular activities mark already exists for this class history, exam subject, and exam type.",
      StatusCodes.CONFLICT,
    );
  }
};

const createCoCurricularActivitiesMark = async (
  payload: TCreateCoCurricularActivitiesMark,
  loggedInUser: TLoggedInUser,
) =>
  prisma.$transaction(async (transaction) => {
    await ensureClassHistoryAvailable(
      transaction,
      payload.class_history_id,
      payload.exam_subject_id,
      payload.exam_type,
    );

    const { class_history_id, ...markData } = payload;
    const created = await transaction.coCurricularActivitiesMark.create({
      data: {
        ...markData,
        class_history_id,
        created_by_id: loggedInUser.user_id,
      },
    });
    await transaction.auditLog.create({
      data: {
        entity_id: created.id,
        entity_name: entityName,
        action: "CREATE",
        changed_by_id: loggedInUser.user_id,
        old_value: Prisma.JsonNull,
        new_value: toAuditJson(payload),
      },
    });
    return created;
  });

const deleteCoCurricularActivitiesMark = async (
  id: string,
  loggedInUser: TLoggedInUser,
) =>
  prisma.$transaction(async (transaction) => {
    const existing =
      await transaction.coCurricularActivitiesMark.findUnique({
        where: { id },
        include: { class_history: true },
      });
    if (!existing) {
      throw new AppError(
        "Co-curricular activities mark not found.",
        StatusCodes.NOT_FOUND,
      );
    }
    const deleted = await transaction.coCurricularActivitiesMark.delete({
      where: { id },
    });
    await transaction.auditLog.create({
      data: {
        entity_id: id,
        entity_name: entityName,
        action: "DELETE",
        changed_by_id: loggedInUser.user_id,
        old_value: {
          ...existing,
          class_history_id: existing.class_history?.id ?? null,
        },
        new_value: Prisma.JsonNull,
      },
    });
    return deleted;
  });

const updateCoCurricularActivitiesMark = async (
  id: string,
  payload: TUpdateCoCurricularActivitiesMark,
  loggedInUser: TLoggedInUser,
) =>
  prisma.$transaction(async (transaction) => {
    const existing =
      await transaction.coCurricularActivitiesMark.findUnique({
        where: { id },
        include: { class_history: true },
      });
    if (!existing) {
      throw new AppError(
        "Co-curricular activities mark not found.",
        StatusCodes.NOT_FOUND,
      );
    }
    await ensureClassHistoryAvailable(
      transaction,
      payload.class_history_id,
      payload.exam_subject_id,
      payload.exam_type,
      id,
    );

    const { class_history_id, ...markData } = payload;
    const data: Prisma.CoCurricularActivitiesMarkUncheckedUpdateInput = {
      ...markData,
      class_history_id,
      updated_by_id: loggedInUser.user_id,
    };
    const updated = await transaction.coCurricularActivitiesMark.update({
      where: { id },
      data,
    });
    await transaction.auditLog.create({
      data: {
        entity_id: id,
        entity_name: entityName,
        action: "UPDATE",
        changed_by_id: loggedInUser.user_id,
        old_value: {
          ...existing,
          class_history_id: existing.class_history?.id ?? null,
        },
        new_value: toAuditJson(payload),
      },
    });
    return updated;
  });

const updateCoCurricularActivitiesMarkField = async (
  id: string,
  payload: TUpdateCoCurricularActivitiesMarkField,
  loggedInUser: TLoggedInUser,
) =>
  prisma.$transaction(async (transaction) => {
    const existing =
      await transaction.coCurricularActivitiesMark.findUnique({
        where: { id },
        include: { class_history: true },
      });
    if (!existing) {
      throw new AppError(
        "Co-curricular activities mark not found.",
        StatusCodes.NOT_FOUND,
      );
    }

    let currentValue: ExamType | ResultGrade | string;
    switch (payload.field) {
      case "class_history_id":
        currentValue = existing.class_history?.id ?? "";
        break;
      case "exam_subject_id":
        currentValue = existing.exam_subject_id;
        break;
      case "exam_type":
        currentValue = existing.exam_type;
        break;
      case "subject_grade":
        currentValue = existing.subject_grade;
        break;
    }
    if (currentValue === payload.value) {
      throw new AppError("Field value already exists.", StatusCodes.CONFLICT);
    }

    const classHistoryId =
      payload.field === "class_history_id"
        ? payload.value
        : existing.class_history?.id;
    if (!classHistoryId) {
      throw new AppError(
        "Co-curricular activities mark is not linked to a class history.",
        StatusCodes.CONFLICT,
      );
    }
    const examType =
      payload.field === "exam_type" ? payload.value : existing.exam_type;
    const examSubjectId =
      payload.field === "exam_subject_id"
        ? payload.value
        : existing.exam_subject_id;
    await ensureClassHistoryAvailable(
      transaction,
      classHistoryId,
      examSubjectId,
      examType,
      id,
    );

    let data: Prisma.CoCurricularActivitiesMarkUncheckedUpdateInput;
    switch (payload.field) {
      case "exam_subject_id":
        data = { exam_subject_id: payload.value };
        break;
      case "subject_grade":
        data = { subject_grade: payload.value };
        break;
      case "exam_type":
        data = { exam_type: payload.value };
        break;
      case "class_history_id":
        data = { class_history_id: payload.value };
        break;
    }
    const updated = await transaction.coCurricularActivitiesMark.update({
      where: { id },
      data: { ...data, updated_by_id: loggedInUser.user_id },
    });
    await transaction.auditLog.create({
      data: {
        entity_id: id,
        entity_name: entityName,
        action: "UPDATE",
        changed_by_id: loggedInUser.user_id,
        old_value: { [payload.field]: currentValue },
        new_value: { [payload.field]: payload.value },
      },
    });
    return updated;
  });

const getAllCoCurricularActivitiesMarks = () =>
  prisma.coCurricularActivitiesMark.findMany({
    orderBy: { created_at: "desc" },
  });

const getCoCurricularActivitiesMarkById = async (id: string) => {
  const mark = await prisma.coCurricularActivitiesMark.findUnique({
    where: { id },
  });
  if (!mark) {
    throw new AppError(
      "Co-curricular activities mark not found.",
      StatusCodes.NOT_FOUND,
    );
  }
  return mark;
};

export const coCurricularActivitiesMarkServices = {
  createCoCurricularActivitiesMark,
  deleteCoCurricularActivitiesMark,
  updateCoCurricularActivitiesMark,
  updateCoCurricularActivitiesMarkField,
  getAllCoCurricularActivitiesMarks,
  getCoCurricularActivitiesMarkById,
};
