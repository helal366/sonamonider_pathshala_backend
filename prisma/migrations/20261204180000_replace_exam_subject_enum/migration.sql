-- Replace enum-backed exam subject names with database-backed strings.
ALTER TABLE "exam_subjects"
ALTER COLUMN "exam_subject_name" TYPE TEXT
USING "exam_subject_name"::TEXT;

ALTER TABLE "book_list"
ALTER COLUMN "subject_group" TYPE TEXT
USING "subject_group"::TEXT;

DROP TYPE "ExamSubjectName";
