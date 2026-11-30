# Project Context

This note captures decisions and implementation context from the October 2026 class-routine work session. Read it before continuing related work.

## Domain models and decisions

- `Period` and `QuranicPeriod` are separate period catalogs. Both store `start_time` and `end_time` as formatted strings such as `8:00 AM`.
- `Subject` and `QuranicSubject` are separate subject catalogs.
- `ClassRoutine` represents a session at exactly one regular `Period` or `QuranicPeriod`. It can link multiple classes, multiple academic teachers, regular subjects, and Quranic subjects. This supports combined sessions such as a shared HIFZ period without duplicating the session row.
- Each new routine must specify exactly one shift. Classes do not yet have a shift-eligibility mapping, so the service stores the selected shift but does not infer or validate a class-to-shift mapping. Existing routines may have a null shift until updated.
- Routine time is read from its related period record; the routine does not duplicate start/end time fields. This avoids time values drifting out of sync when a period is edited.
- A teacher must not have overlapping routine periods across any shift. A class must not have overlapping routines in the same shift. Both checks use half-open overlap semantics, so back-to-back periods are allowed. Multiple teachers and classes within the same routine are an intentional combined session. This is service-level protection, not a database exclusion constraint; direct database writes can bypass it.
- The requested Prisma table mapping is currently `@@map("class_rotine")` (spelled `rotine`) in `prisma/schema/classRoutine.prisma`.

## Recent business logic: staff payments and student fees

- Staff salary rates and student fee rates are separate from their payment records. Rate records carry effective dates; payment records store the amount actually paid, the payment date, and an optional unique receipt number. Payment amounts are supplied explicitly; these services do not calculate payments from rates or generate them automatically.
- Staff salary rates apply to exactly one academic or management staff member and record monthly salary, Eid bonus, change type (`INITIAL`, `INCREMENT`, or `ADJUSTMENT`), effective date, and optional note. A staff member cannot have two rates of the same staff category with the same effective date.
- Staff payments apply to exactly one academic or management staff member. Payment types are monthly salary, Eid-ul-Fitr bonus, Eid-ul-Adha bonus, and performance bonus. A staff member can have at most one payment for a given payment type and payment-period key.
- Student fee rates belong to a student and are categorized by fee type and billing frequency (`MONTHLY`, `HALF_YEARLY`, `YEARLY`, or `ONE_TIME`), with an amount and effective date range. A student cannot have duplicate rates for the same fee type, frequency, and effective start date.
- Student fee payments are recorded against a student, academic year, fee type, billing frequency, and billing-period key. At most one payment can exist for the same student, fee type, frequency, academic year, and billing-period key.
- Student fee payments track online status as `PENDING`, `SUCCESS`, `FAILED`, or `CANCELLED`. Gateway initiation creates or reuses a pending payment; verified gateway callbacks finalize it. Staff-entered payment records default to `SUCCESS`; `paid_at` is unset for pending, failed, and cancelled attempts. Failed and cancelled online payments store separate reasons, using a generic message if the callback omits one.
- Student fee assessments use `is_applied` to determine online tuition-payment eligibility. It is true only for monthly tuition, session, admission, monthly academic evaluation, half-yearly exam, annual exam, and ID-card/sheet/suggestion/syllabus fees; tuition payment initiation rejects other assessments before contacting SSLCommerz.
- SSLCommerz initiation sends IPN notifications to `POST /api/v1/smps/tuition_fee/ipn`. The endpoint verifies successful notifications against SSLCommerz's validation API, including transaction ID, amount, and BDT currency, before marking a payment successful. Non-success IPNs are acknowledged without changing payment status; the existing fail/cancel return endpoints handle those outcomes. Configure `BACKEND_URL` as the public HTTPS backend origin in production so SSLCommerz can reach the callback URLs.
- Rate effective dates are stored and uniqueness is enforced for matching effective start dates; the current services do not check for overlapping effective date ranges.
- Create, single-field update, and delete operations for rates and payments are available to Super Admin, Admin, Teacher Admin, and Management roles. A Management user must have the `ACCOUNTANT` position. Creation verifies that referenced staff, students, and academic years exist; amounts must be nonnegative.
- Each rate/payment mutation and its audit log entry are written in the same database transaction.

## API modules

Mounted in `src/app.ts`:

- `/api/v1/smps/period`
- `/api/v1/smps/general_subject`
- `/api/v1/smps/quranic_class_period`
- `/api/v1/smps/quranic_subject`
- `/api/v1/smps/class_routine`

The modules provide create, full update, single-field update, delete, list, and get-by-ID operations where applicable. Mutations are Super Admin-only; catalog and routine GET routes allow Super Admin, Admin, and Teacher Admin. Mutations write audit logs transactionally. Period deletion is blocked when used by a routine; subject deletion is blocked when linked to a routine. Quranic period deletion also checks routine and class-history references.

## Validation and schedule behavior

- Quranic period create/update validation accepts 12-hour AM/PM time strings and requires end time to be later than start time.
- ClassRoutine request validation requires at least one class and teacher, exactly one of `period_id` or `quranic_period_id`, and unique class, teacher, and subject IDs. Request arrays are `class_ids`, `teacher_ids`, `subject_ids`, and `quranic_subject_ids`; `shift` is required for new/updated routines and accepts the `Shift` enum.
- ClassRoutine create/update checks that referenced classes, teachers, period, and both subject types exist, and validates `shift` against the Shift enum.
- ClassRoutine create/update and period time changes check teacher overlaps across all shifts and class overlaps within a shift, across regular and Quranic periods.
- The class-routine migration copies existing single-class and single-teacher links into join tables. Existing rows have no reliable shift assignment, so `shift` remains nullable for legacy data; update those rows with a shift before relying on class-overlap checks for them.
- Period names are unique (`GeneralPeriod.general_period_name` and `QuranicPeriod.quranic_period_name`). If one display name needs different time definitions, this uniqueness/design needs reconsideration.

## Verification completed

After adding the Period, Subject, and ClassRoutine modules, these checks passed:

- `pnpm run typecheck`
- `pnpm exec prisma validate`
- `git diff --check`
- Targeted ClassRoutine Zod checks for valid input, missing/both period IDs, and duplicate subjects

## Worktree status

At the end of this session, the schema and module changes were still uncommitted. Preserve them; inspect `git status` before making further changes.
