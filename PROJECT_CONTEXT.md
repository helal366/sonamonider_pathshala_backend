# Project Context

This is the working design and domain reference for the Sonamonider Pathshala
backend. Treat Prisma schemas and current service behavior as authoritative; this
document records invariants and implementation details that are easy to miss.

## Project shape

- TypeScript, Express 5, PostgreSQL, and Prisma ORM 7.
- `src/server.ts` starts the API. `src/app.ts` applies middleware and mounts
  feature routers under `/api/v1/smps`.
- Feature modules live in `src/modules/<feature>/` and normally contain route,
  controller, service, and Zod validation files.
- Prisma models are split among `prisma/schema/*.prisma`; Prisma configuration
  is in `prisma7.config.ts`. The generated client is under
  `src/generated/prisma` and application code imports it through `#db-client`.
- `src/lib/prisma.ts` is the canonical Prisma client setup.

## Identity, roles, and authorization

- `User` is the shared identity record. It contains account/contact details,
  login credentials, `current_role`, `current_position_id`, `active_status`,
  and `is_deleted`.
- Role values are `SUPER_ADMIN`, `ADMIN`, `TEACHER_ADMIN`, `ACADEMIC`,
  `MANAGEMENT`, `STUDENT`, and `GOVERNING_BODY`. Profiles are separate related
  records: `AcademicStaff`, `ManagementStaff`, `Student`, and `GoverningBody`.
- `UserPosition` is a dynamic, unique-name catalog; positions are not a Prisma
  enum. Role/position combinations are checked in user creation logic.
  Student and governing-body profiles use their matching positions; staff
  profiles use academic- or management-staff positions. Other workflows may
  have additional role/position rules.
- Login uses `user_name` and a bcrypt password. Authentication accepts an
  access token from the `accessToken` cookie or an Authorization header.
  `userAuth` reloads the account and checks current role, active status, and
  deletion status on each request; route-level role lists still determine
  permissions.
- User creation supports Management, Academic, Student, and Governing Body
  profiles. A student onboarding request also creates the first enrollment
  history and its fee assessments. Welcome email/OTP delivery happens after
  the database transaction; the response reports whether email was sent.

## Academic catalogs and timetables

There are three distinct period/subject catalogs. Keep their models and IDs
separate; a Quranic subject is not a General or Arabic subject.

- **General:** `GeneralPeriod` stores a unique name and `start_time` /
  `end_time`; `GeneralSubject` stores a unique subject name. Both can be linked
  to class routines.
- **Arabic:** `ArabicPeriod` and `ArabicSubject` are separate unique-name
  catalogs and can be linked to class routines.
- **Quranic:** `QuranicPeriod` stores a unique name and times.
  `QuranicSubject` is used by class histories as well as routines.
  `ClassHistoryQuranicPeriod` joins an enrollment history to one or more
  Quranic periods; the same period cannot be linked twice to one history.
- Period times are stored as strings, not native time values. Validate time
  input and ordering in the service/validation layer; database constraints do
  not enforce valid clock formats or `end_time > start_time`.
- `ClassRoutine` represents one shared session and can include multiple
  classes, teachers, and subject IDs. It must reference exactly one of
  `general_period_id`, `quranic_period_id`, or `arabic_period_id`. Routine
  create/update checks referenced records and compares time ranges across all
  three period catalogs.
- The routine validator checks every supplied subject ID against its catalog,
  but does not currently enforce that only the subject catalog corresponding
  to the selected period is populated.
- A teacher cannot have overlapping routines across shifts. A class cannot
  have overlapping routines in the same shift. The overlap check uses
  half-open time ranges, so adjacent periods are allowed; existing routines
  with a null shift are considered when checking class conflicts. Times from
  before 5:00 AM or after 9:00 PM are rejected. This is service-level
  protection, not a database constraint.
- Class-to-shift eligibility is not inferred for routines. Student enrollment
  has its own shift/section validation.
- Deletion protections differ by catalog: General and Arabic subjects and
  General periods are protected when used by routines. Quranic subjects and
  periods also have class-history references to protect. Check the specific
  service before changing deletion behavior. Arabic-period deletion does not
  currently perform the same explicit routine-use precheck.
- Period names are globally unique within their own catalog. If the same name
  needs different time definitions, reconsider that uniqueness and model.

## Students and yearly class history

- `Student` is a profile linked one-to-one to a `User`. `active_class_id` is a
  current-class convenience field; `ClassHistory` is the enrollment record for
  each student/class/academic year.
- A history snapshots class, academic year, roll number, shift, section,
  version, department, start/end dates, Quranic subject, and linked Quranic
  periods. The year is represented by a unique `AcademicYear` name; onboarding
  expects a four-digit year and uses January 1 through December 31 (UTC) as
  history bounds.
- Class-history uniqueness protects a roll number within class, academic year,
  shift, version, section, and department. Services also reject a student
  already enrolled in the target academic year. Preserve both the history
  trail and `Student.active_class_id`; do not overwrite old history when
  promoting or readmitting.
- Initial student creation validates an active class, year, shift, section,
  version, department, Quranic subject, and one or more distinct Quranic
  periods. `MORNING` requires `MADRASHA`; `DAY` requires `SCHOOL`. For
  Playgroup, Nursery, Kindergarten, Grade One, and Grade Two, Madrasha
  requires `ARABIC` version and School requires `ENGLISH`. The current helper
  does not apply that section/version pairing check to every higher grade.
- Initial onboarding creates a class history, links its Quranic periods, and
  copies the matching standard student fee rates into fee assessments.
- `studentReadmission` is for the immediately previous year's enrolled
  student: the previous-year history must end at that year's boundary, the
  target year must not already have a history, and deleted profiles are
  rejected. It updates the active class, reactivates an inactive account, and
  creates a new history and fee assessments transactionally.
- `oldStudentAdmission` is a separate recovery path for an existing student
  who has history but no history for the target year or the immediately
  previous year. It creates a new history and updates the active class; unlike
  regular onboarding/readmission, the current implementation does not create
  fee assessments in this path.
- `deactivateNotReadmittedStudents` marks active, non-deleted students
  inactive when they have a history for the previous year but none for the
  target year. This changes `active_status`; it does not set `is_deleted`.
- Responsible teachers are assigned to a student profile only when both the
  teacher and student are active and not deleted. Assignment/disconnection is
  audited and attempts email notifications to both parties.
- The class-history API is read-oriented and supports filtering by student,
  class, and academic year. Student list filtering by class uses the current
  `active_class_id`, not historical enrollment.

## Student fees and tuition payments

- `StandardStudentFeeRate` stores fee type, billing frequency, section,
  version, department, amount, and a many-to-many assignment to classes. It is
  not a per-student effective-date rate table. When a matching schedule is
  needed, application logic requires exactly one rate for each fee type and
  frequency.
- `StudentFeeAssessment` is the student/history-specific assessed amount:
  `amount`, `discount_amount`, and `amount_to_pay`, unique per history, fee
  type, and frequency. The amount is copied from the matching standard rate.
- Standard-rate changes synchronize matching assessments in class histories
  for the current calendar year. Discounts are preserved and
  `amount_to_pay` is recalculated. An update is rejected if the new amount is
  below a student's discount or if changing fee type/frequency collides with
  another assessment. Changes to intensive-care/Quranic duration fields do
  not trigger assessment synchronization.
- `is_applied` is derived from fee type, not a free payment toggle. Online
  payment eligibility currently includes monthly tuition, session, admission,
  monthly academic evaluation, half-yearly exam, annual exam, and
  ID-card/sheet/suggestion/syllabus fees. Other fee types are not eligible for
  online payment.
- Staff-entered `StudentFeePayment` records are attached to a student's class
  history and academic year. Payment amount is explicit; it is not calculated
  from an assessment. Payment uniqueness is by class history, fee type,
  frequency, academic year, and billing-period month. `billing_period_key` is
  also stored but is not part of that unique constraint.
- Online tuition payment uses SSLCommerz. Initiation requires an eligible
  assessment and charges its `amount_to_pay`; it creates/reuses a pending
  transaction only when no successful or pending payment already exists.
  Successful callbacks/IPNs are verified against SSLCommerz (transaction ID,
  amount, and BDT currency) before finalization. Status can only transition
  from `PENDING` to a final state; repeated same-state callbacks are
  idempotent. Failed/cancelled reasons are stored separately.
- Student-fee schedules, assessments, and staff-entered payments are managed
  by Super Admin, Admin, Teacher Admin, and Management users whose position is
  `ACCOUNTANT`. Keep this check in the service as well as route authorization.

## Staff salary rates and payments

- `StaffSalaryRate` is a rate/history record for exactly one Academic Staff or
  Management Staff member. It stores monthly salary, Eid bonus, change type
  (`INITIAL`, `INCREMENT`, `ADJUSTMENT`), effective date, and optional note.
  The service requires exactly one staff profile ID; uniqueness is per staff
  profile and effective date. It does not check for overlapping effective
  date ranges.
- `StaffPayment` records the amount actually paid, type, payment-period key,
  date, and optional unique receipt number. The service requires exactly one
  staff profile ID. A staff profile cannot have duplicate payment type and
  period keys. Payment types include monthly salary, Eid bonuses, profit bonus,
  and performance bonus.
- Payment amounts are supplied explicitly. Salary rates do not automatically
  calculate or create payment records. Mutations and audit entries are
  transactional.
- Management users can manage rates/payments only with the `ACCOUNTANT`
  position; the other authorized financial roles are Super Admin, Admin, and
  Teacher Admin.

## Exam subjects, marks, and results

- `ExamSubject` is a class/section/version/department-specific catalog entry.
  `exam_subject_type` is `MAIN`, `CO_CURRICULAR_ACTIVITIES`, or
  `MORAL_AND_MANNERS_EVALUATION`; the default is `MAIN`.
- Seed data maps Madrasha to `Section.MADRASHA` / `Version.ARABIC` and School
  to `Section.SCHOOL` / `Version.ENGLISH`. Main subject lists vary by grade;
  co-curricular and moral/manners subjects are also seeded by their respective
  types. See `src/utils/seed/seedExamSubject/seedExamSubject.ts` for the
  precise current catalog.
- Monthly marks have nullable month columns and are unique per class history
  and exam subject. Half-yearly and annual marks are also associated with an
  exam subject. Co-curricular and moral/manners marks each store one
  `subject_grade` per exam subject and exam type; their uniqueness is per class
  history, subject, and exam type. The service verifies the subject category
  and that its class/section/version/department match the class history.
- `ExamSubject` database uniqueness is class, section, version, subject name,
  and department; exam subject type is not part of that unique key.
- `AcademicResult` holds academic-result strings for staff/governing-body
  profiles; it is not a student's per-year class-history result record.

## Book lists

- A `Booklist` entry belongs to a class and carries section, version,
  department, publisher, active/main flags, and optional `subject_group`.
- When a `subject_group` is supplied, the book-list service resolves it to an
  active exam subject with the same class, section, version, and department.
  It stores the group as a string, not an `ExamSubject` foreign key.
- `pnpm seedBookList` runs the book-list seed. Avoid assuming a book name alone
  is unique; the model and service include class/publisher/section/version
  details in duplicate handling.

## Family information, addresses, and other profiles

- `ParentsDetails` stores father/mother contact, occupation, education, and
  income fields. A record can be linked to multiple users; the user carries
  the optional `parents_details_id` link. Parent data may therefore be shared
  by siblings.
- `SpouseInformation` is optional and has a unique optional `user_id`, so one
  user has at most one spouse record. Spouse information can have its own
  optional present and permanent addresses.
- Present and permanent addresses are separate models. A user references each
  through optional address IDs; spouse-linked addresses use their spouse
  relation. Keep the correct address type and owner linkage when changing
  address services.
- Academic staff, management staff, governing-body members, and students each
  have distinct profile records. Academic results are one-to-one with the
  applicable staff/governing-body profile.
- `PromotionRequest` records proposed role/position changes and a pending,
  approved, or rejected state. `PromotionHistory` records position/role
  transitions with start/end dates. Update both the shared User state and the
  correct profile/history when implementing promotion behavior.
- Audit logs store entity name/ID, action, actor, and old/new JSON snapshots.
  Most domain mutations write audit records in the same database transaction;
  preserve that atomicity when modifying mutation services.

## Seeds

- `pnpm seed` runs the base seed: academic years, classes, Quranic catalogs,
  General/Arabic catalogs, staff/positions, and standard student-fee rates.
  The current base seed includes academic years 2020-2027 and classes from
  Nurani/Nazera/Hifz groups through Grades One-Ten.
- `pnpm seedExamSubject` seeds exam subjects and types.
- `pnpm seedBookList` seeds books.
- `pnpm seedStudent`, `pnpm seedStudent2`, and `pnpm seedStudent3` run separate
  student fixture batches.
- Many catalog seeds use `createMany({ skipDuplicates: true })`; that makes
  inserts repeatable but does not generally update existing values. Inspect
  each seeder before relying on reruns to synchronize changed data.

## API modules

`src/app.ts` is the source of truth for mounts. Current feature groups include:

- Identity and profiles: `/auth`, `/email`, `/user`,
  `/management_staff_patch`, `/position`, `/academic_staff`,
  `/academic_result`, `/promotion_request`, `/promotion_history`.
- Student and academics: `/student`, `/class`, `/class_history`,
  `/academic_year`, `/class_routine`, `/general_period`,
  `/general_subject`, `/arabic_period`, `/arabic_subject`,
  `/quranic_class_period`, `/quranic_subject`, `/book_list`.
- Exams: `/exam_subject`, `/monthly_exam_mark`,
  `/half_yearly_exam_mark`, `/annual_exam_mark`,
  `/co_curricular_activities_mark`, `/moral_manners_evaluation_mark`,
  `/exam_result`.
- Finance: `/assigned_student_fee_rate`, `/student_fee`, `/tuition_fee`,
  `/staff_payment`.
- Family/contact: `/parents_details`, `/spouse_information`, and user-address
  routes mounted under `/user`.

The full paths are prefixed with `/api/v1/smps`. Check each route file for its
required roles; authorization is intentionally not identical across modules.

## Implementation and validation conventions

- Use `.js` extensions on relative TypeScript imports.
- Use Zod v4 via `import z4 from "zod/v4"` and existing validation middleware.
- Use `catchAsync`, `AppError`, and `http-status-codes` for service/controller
  errors. Successful controllers should use `sendResponse`.
- Use `#db-client` / the canonical Prisma client and preserve transactions
  around related writes and audit records.
- Preserve explicit role checks and existing ownership/relationship checks.
  Do not rely on foreign keys alone for business rules implemented in services.

Useful repository commands:

- `pnpm run typecheck`
- `pnpm build` (regenerates Prisma Client and bundles the API)
- `pnpm exec prisma validate`
- `pnpm db:migrate`
- `pnpm seed`, `pnpm seedExamSubject`, `pnpm seedBookList`

There is no dedicated test script in `package.json`. `pnpm db:push` includes
`--force-reset`, and `pnpm db:reset` removes migration files; do not use either
without explicitly confirming the target database and intended data loss.
