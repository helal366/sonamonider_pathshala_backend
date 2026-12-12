I found two remaining correctness issues in the reviewed workflows:

Medium — duplicate admission can slip through concurrent requests. Readmission checks for an existing student/year enrollment before creating history, but the database schema has no uniqueness constraint on (student_id, academic_year_id). Two concurrent readmission requests can both pass the check and create separate history records if their class/roll details differ. Old-student admission has the same risk, and its history checks happen before its transaction. See student.service.ts, oldStudentAdmission, and classHistory.prisma. A database constraint or equivalent concurrency-safe enforcement would prevent this.

Medium — student username generation can conflict across roles. Usernames are globally unique, but the count used to generate them is scoped to the requested role. If a student shares a mobile number with an existing user of another role, the student count can be zero and the service will try to use the same mobile number as that user’s username. See userCreation.service.ts, userCount, and user.prisma.

\*\*\* Create user staff
{
"full_name": "Asma Akter",
"mobile_number": "01322035427",
"gender": "FEMALE",
"email": "asmaakter26696@gmail.com",
"position_name": "ACADEMIC_STAFF",
"role_name": "ACADEMIC",
"joining_date": "2025-07-31T00:00:00.000Z"
}

\*\*\* Create user student
{
"full_name": "Ibrahim Abdullah",
"mobile_number": "01723564946",
"gender": "MALE",
"email": "fais23635@gmail.com",
"position_name": "STUDENT",
"role_name": "STUDENT",
"joining_date": "2026-01-01",
"active_class_id":"9f418e8d-5f56-4244-83dd-a4fe9ee8492b",
"academic_year_name":"2026",
"roll_number": 1,
"shift_name": "MORNING",
"section":"MADRASHA",
"version":"ENGLISH",
"department": "GENERAL",
"quranic_subject_name":"NURANI_AMMAPARA",
"quranic_period_ids": ["75d13d6f-e3cb-434b-a160-2f6fffaf36bf", "7fcfa5fb-8c3e-4728-97e0-431ae888cd1c"],
"arabic_subject_names": ["ARABIC"],
"arabic_period_ids": ["5a7aa0ba-96c4-4d2d-a721-e87ba9a3a230"]
}

\*\*\* login
{
"user_name": "01511556616",
"user_password": "123456"
}

\*\*\* verify email
{
"email": "asmaakter26696@gmail.com",
"otp": "318452"
}

*\*\* change password
{
"current_password": "*C3Trq",
"new_password": "123456",
"confirm_password": "123456"
}

\*\*\* Create promotion request
{
"user_id": "46ba13ef-1185-4ee1-a5f8-1cedf4499b92",
"old_position": "ACADEMIC_STAFF",
"new_position": "ASSISTANT_TEACHER",
"old_role": "ACADEMIC",
"new_role": "ACADEMIC"
}

\*\*\*\* action promotion request
{
"action_status": "APPROVED",
"effective_date": "2026-10-27T00:00:00.000Z"
}

---

i have updated the zod and route file of coCurricularActivitiesMark module. the change is #sym:co_curricular_activities_id instead of id. now check the other files , controller and service layer. do i need to use #sym:co_curricular_activities_id word in controller ? here i see req: Request<{ id: string }> and the file is not showing any error.


### card type:
* "card_type": "VISA-Dutch Bangla",    "status": "VALID",        "risk_level": "0",   "risk_title": "Safe"
*


***********************************************************
### COMMAND FOR EXAM SUBJECTS:
check seed folder and all the seed files and ExamSubject prisma model and related enums.
i have created a folder name as seedExamSubject and seed function already. and another file name as runSeedExamSubject.ts and writen necessary fucntions. but in data, there are some updates and the updated data are attached as follows. one enum is added in updated data that is ExamSubjectType. so update seed files accordingly.
important: madrasha means Section: MADRASHA and Version: ARABIC. school means Section: SCHOOL, Version: ENGLISH

**************************************************************************************
* FOR ExamSubjectType MAIN
**************************************************************************************

- exam subjects for playgroup, nursery, kindergarten madrasha are: ARABIC, ENGLISH, MATHEMATICS, BENGALI.

- exam subjects for playgroup, nursery, kindergarten school are: ENGLISH, MATHEMATICS, BENGALI.

- exam subjects for grade one madrasha are: ARABIC, ENGLISH, MATHEMATICS, BENGALI, TEACHING_OF_ISLAM

- exam subjects for grade one school are: ENGLISH, MATHEMATICS, BENGALI,

- exam subjects for grade two madrasha are: ARABIC, ENGLISH, MATHEMATICS, BENGALI, TEACHING_OF_ISLAM

- exam subjects for grade two school are: ENGLISH, MATHEMATICS, BENGALI,

- exam subjects for grade three madrasha are: ARABIC, AQAEED_AND_FIQH, ENGLISH, ELEMENTARY_MATHEMATICS, BENGALI, ELEMENTARY_SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES

- exam subjects for grade three school are: ENGLISH, ELEMENTARY_MATHEMATICS, BENGALI, ELEMENTARY_SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES, ISLAM_AND_MORAL_EDUCATION

- exam subjects for grade four madrasha are: ARABIC_1ST, ARABIC_2ND, AQAEED_AND_FIQH, ENGLISH, ELEMENTARY_MATHEMATICS, BENGALI, ELEMENTARY_SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES

- exam subjects for grade four school are: ENGLISH, ELEMENTARY_MATHEMATICS, BENGALI, ELEMENTARY_SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES, ISLAM_AND_MORAL_EDUCATION

- exam subjects for grade five madrasha are: ARABIC_1ST, ARABIC_2ND, AQAEED_AND_FIQH, ENGLISH, ELEMENTARY_MATHEMATICS, BENGALI, ELEMENTARY_SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES

- exam subjects for grade five school are: ENGLISH, ELEMENTARY_MATHEMATICS, BENGALI, ELEMENTARY_SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES, ISLAM_AND_MORAL_EDUCATION

- exam subjects for grade six madrasha are: ARABIC_1ST, ARABIC_2ND, AQAEED_AND_FIQH, ENGLISH_1ST, ENGLISH_2ND, MATHEMATICS, BENGALI_1ST, BENGALI_2ND, SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES, ICT, AGRICULTURE, HOME_SCIENCE,

- exam subjects for grade six school are: ENGLISH_1ST, ENGLISH_2ND, MATHEMATICS, BENGALI_1ST, BENGALI_2ND, SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES, ICT, AGRICULTURE, HOME_SCIENCE, ISLAM_AND_MORAL_EDUCATION

- exam subjects for grade seven madrasha are: ARABIC_1ST, ARABIC_2ND, AQAEED_AND_FIQH, ENGLISH_1ST, ENGLISH_2ND, MATHEMATICS, BENGALI_1ST, BENGALI_2ND, SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES, ICT, AGRICULTURE, HOME_SCIENCE,

- exam subjects for grade seven school are: ENGLISH_1ST, ENGLISH_2ND, MATHEMATICS, BENGALI_1ST, BENGALI_2ND, SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES, ICT, AGRICULTURE, HOME_SCIENCE, ISLAM_AND_MORAL_EDUCATION

- exam subjects for grade eight madrasha are: ARABIC_1ST, ARABIC_2ND, AQAEED_AND_FIQH, ENGLISH_1ST, ENGLISH_2ND, MATHEMATICS, BENGALI_1ST, BENGALI_2ND, SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES, ICT, AGRICULTURE, HOME_SCIENCE

- exam subjects for grade eight school are: ENGLISH_1ST, ENGLISH_2ND, MATHEMATICS, BENGALI_1ST, BENGALI_2ND, SCIENCE, BANGLADESH_AND_GLOBAL_STUDIES, ICT, AGRICULTURE, HOME_SCIENCE, ISLAM_AND_MORAL_EDUCATION

**************************************************************************************
* FOR ExamSubjectType CO_CURRICULAR_ACTIVITIES
***************************************************************************************

- exam subjects for playgroup madrasha and school both are: SPOKEN_HOUR, DRAWING, AKHLAKE_HASANAH, CULTURUL_ACTIVITIES, SPORTS_AND_SCOUT

- exam subjects for nursery, KINDERGARTEN madrasha and school both are: GENERAL_KNOWLEDGE, SPOKEN_HOUR, DRAWING, AKHLAKE_HASANAH, CULTURUL_ACTIVITIES, SPORTS_AND_SCOUT, 

- exam subjects for grade one, grade two, grade three, grade four madrasha and school both are: GENERAL_KNOWLEDGE, SPOKEN_HOUR, AKHLAKE_HASANAH, CULTURUL_ACTIVITIES, SPORTS_AND_SCOUT

- exam subjects for grade five, grade six, grade seven, grade eight madrasha and school both are: SPOKEN_HOUR, AKHLAKE_HASANAH, CULTURUL_ACTIVITIES, SPORTS_AND_SCOUT

**************************************************************************************
* FOR ExamSubjectType MORAL_AND_MANNERS_EVALUATION
***************************************************************************************
- exam subjects for all classes both madrasha and school are: CLEANLINESS, CLASS_PERFORMANCE, SPEAKING_THE_TRUTH, SPEAKING_THE_CORRECT, SALAT_AND_RELIGIOUS_WORK