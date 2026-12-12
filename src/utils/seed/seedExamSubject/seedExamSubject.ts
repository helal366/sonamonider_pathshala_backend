import {
  Department,
  ExamSubjectType,
  Section,
  Version,
} from "#db-client";
import { prisma } from "../../../lib/prisma.js";

const coCurricularSubjects = {
  playgroup: [
    "SPOKEN_HOUR",
    "DRAWING",
    "AKHLAKE_HASANAH",
    "CULTURUL_ACTIVITIES",
    "SPORTS_AND_SCOUT",
  ],
  earlyChildhood: [
    "GENERAL_KNOWLEDGE",
    "SPOKEN_HOUR",
    "DRAWING",
    "AKHLAKE_HASANAH",
    "CULTURUL_ACTIVITIES",
    "SPORTS_AND_SCOUT",
  ],
  gradesOneToFour: [
    "GENERAL_KNOWLEDGE",
    "SPOKEN_HOUR",
    "AKHLAKE_HASANAH",
    "CULTURUL_ACTIVITIES",
    "SPORTS_AND_SCOUT",
  ],
  gradesFiveToEight: [
    "SPOKEN_HOUR",
    "AKHLAKE_HASANAH",
    "CULTURUL_ACTIVITIES",
    "SPORTS_AND_SCOUT",
  ],
} as const;

const moralAndMannersSubjects = [
  "CLEANLINESS",
  "CLASS_PERFORMANCE",
  "SPEAKING_THE_TRUTH",
  "SPEAKING_THE_CORRECT",
  "SALAT_AND_RELIGIOUS_WORK",
];

const examSubjectsByClass = [
  {
    className: "PLAYGROUP",
    madrasha: ["ARABIC", "ENGLISH", "MATHEMATICS", "BENGALI"],
    school: ["ENGLISH", "MATHEMATICS", "BENGALI"],
    coCurricular: coCurricularSubjects.playgroup,
  },
  {
    className: "NURSERY",
    madrasha: ["ARABIC", "ENGLISH", "MATHEMATICS", "BENGALI"],
    school: ["ENGLISH", "MATHEMATICS", "BENGALI"],
    coCurricular: coCurricularSubjects.earlyChildhood,
  },
  {
    className: "KINDERGARTEN",
    madrasha: ["ARABIC", "ENGLISH", "MATHEMATICS", "BENGALI"],
    school: ["ENGLISH", "MATHEMATICS", "BENGALI"],
    coCurricular: coCurricularSubjects.earlyChildhood,
  },
  {
    className: "GRADE_ONE",
    madrasha: [
      "ARABIC",
      "ENGLISH",
      "MATHEMATICS",
      "BENGALI",
      "TEACHING_OF_ISLAM",
    ],
    school: ["ENGLISH", "MATHEMATICS", "BENGALI"],
    coCurricular: coCurricularSubjects.gradesOneToFour,
  },
  {
    className: "GRADE_TWO",
    madrasha: [
      "ARABIC",
      "ENGLISH",
      "MATHEMATICS",
      "BENGALI",
      "TEACHING_OF_ISLAM",
    ],
    school: ["ENGLISH", "MATHEMATICS", "BENGALI"],
    coCurricular: coCurricularSubjects.gradesOneToFour,
  },
  {
    className: "GRADE_THREE",
    madrasha: [
      "ARABIC",
      "AQAEED_AND_FIQH",
      "ENGLISH",
      "ELEMENTARY_MATHEMATICS",
      "BENGALI",
      "ELEMENTARY_SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
    ],
    school: [
      "ENGLISH",
      "ELEMENTARY_MATHEMATICS",
      "BENGALI",
      "ELEMENTARY_SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
      "ISLAM_AND_MORAL_EDUCATION",
    ],
    coCurricular: coCurricularSubjects.gradesOneToFour,
  },
  {
    className: "GRADE_FOUR",
    madrasha: [
      "ARABIC_1ST",
      "ARABIC_2ND",
      "AQAEED_AND_FIQH",
      "ENGLISH",
      "ELEMENTARY_MATHEMATICS",
      "BENGALI",
      "ELEMENTARY_SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
    ],
    school: [
      "ENGLISH",
      "ELEMENTARY_MATHEMATICS",
      "BENGALI",
      "ELEMENTARY_SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
      "ISLAM_AND_MORAL_EDUCATION",
    ],
    coCurricular: coCurricularSubjects.gradesOneToFour,
  },
  {
    className: "GRADE_FIVE",
    madrasha: [
      "ARABIC_1ST",
      "ARABIC_2ND",
      "AQAEED_AND_FIQH",
      "ENGLISH",
      "ELEMENTARY_MATHEMATICS",
      "BENGALI",
      "ELEMENTARY_SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
    ],
    school: [
      "ENGLISH",
      "ELEMENTARY_MATHEMATICS",
      "BENGALI",
      "ELEMENTARY_SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
      "ISLAM_AND_MORAL_EDUCATION",
    ],
    coCurricular: coCurricularSubjects.gradesFiveToEight,
  },
  {
    className: "GRADE_SIX",
    madrasha: [
      "ARABIC_1ST",
      "ARABIC_2ND",
      "AQAEED_AND_FIQH",
      "ENGLISH_1ST",
      "ENGLISH_2ND",
      "MATHEMATICS",
      "BENGALI_1ST",
      "BENGALI_2ND",
      "SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
      "ICT",
      "AGRICULTURE",
      "HOME_SCIENCE",
    ],
    school: [
      "ENGLISH_1ST",
      "ENGLISH_2ND",
      "MATHEMATICS",
      "BENGALI_1ST",
      "BENGALI_2ND",
      "SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
      "ICT",
      "AGRICULTURE",
      "HOME_SCIENCE",
      "ISLAM_AND_MORAL_EDUCATION",
    ],
    coCurricular: coCurricularSubjects.gradesFiveToEight,
  },
  {
    className: "GRADE_SEVEN",
    madrasha: [
      "ARABIC_1ST",
      "ARABIC_2ND",
      "AQAEED_AND_FIQH",
      "ENGLISH_1ST",
      "ENGLISH_2ND",
      "MATHEMATICS",
      "BENGALI_1ST",
      "BENGALI_2ND",
      "SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
      "ICT",
      "AGRICULTURE",
      "HOME_SCIENCE",
    ],
    school: [
      "ENGLISH_1ST",
      "ENGLISH_2ND",
      "MATHEMATICS",
      "BENGALI_1ST",
      "BENGALI_2ND",
      "SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
      "ICT",
      "AGRICULTURE",
      "HOME_SCIENCE",
      "ISLAM_AND_MORAL_EDUCATION",
    ],
    coCurricular: coCurricularSubjects.gradesFiveToEight,
  },
  {
    className: "GRADE_EIGHT",
    madrasha: [
      "ARABIC_1ST",
      "ARABIC_2ND",
      "AQAEED_AND_FIQH",
      "ENGLISH_1ST",
      "ENGLISH_2ND",
      "MATHEMATICS",
      "BENGALI_1ST",
      "BENGALI_2ND",
      "SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
      "ICT",
      "AGRICULTURE",
      "HOME_SCIENCE",
    ],
    school: [
      "ENGLISH_1ST",
      "ENGLISH_2ND",
      "MATHEMATICS",
      "BENGALI_1ST",
      "BENGALI_2ND",
      "SCIENCE",
      "BANGLADESH_AND_GLOBAL_STUDIES",
      "ICT",
      "AGRICULTURE",
      "HOME_SCIENCE",
      "ISLAM_AND_MORAL_EDUCATION",
    ],
    coCurricular: coCurricularSubjects.gradesFiveToEight,
  },
];

export const runSeedExamSubjects = async () => {
  const classes = await prisma.class.findMany({
    where: {
      class_name: {
        in: examSubjectsByClass.map(({ className }) => className),
      },
    },
    select: { id: true, class_name: true },
  });
  const classIds = new Map(
    classes.map(({ id, class_name }) => [class_name, id]),
  );
  const missingClasses = examSubjectsByClass
    .map(({ className }) => className)
    .filter((className) => !classIds.has(className));

  if (missingClasses.length > 0) {
    throw new Error(
      `Cannot seed exam subjects; missing classes: ${missingClasses.join(", ")}`,
    );
  }

  const data = examSubjectsByClass.flatMap(
    ({ className, madrasha, school, coCurricular }) => {
      const classId = classIds.get(className);

      if (!classId) {
        throw new Error(
          `Class ${className} was not loaded for exam subject seeding.`,
        );
      }

      return [
        {
          class_id: classId,
          section: Section.MADRASHA,
          version: Version.ARABIC,
          mainSubjects: madrasha,
        },
        {
          class_id: classId,
          section: Section.SCHOOL,
          version: Version.ENGLISH,
          mainSubjects: school,
        },
      ].flatMap(({ class_id, section, version, mainSubjects }) => [
        ...mainSubjects.map((exam_subject_name) => ({
          class_id,
          section,
          version,
          department: Department.GENERAL,
          exam_subject_name,
          exam_subject_type: ExamSubjectType.MAIN,
        })),
        ...coCurricular.map((exam_subject_name) => ({
          class_id,
          section,
          version,
          department: Department.GENERAL,
          exam_subject_name,
          exam_subject_type: ExamSubjectType.CO_CURRICULAR_ACTIVITIES,
        })),
        ...moralAndMannersSubjects.map((exam_subject_name) => ({
          class_id,
          section,
          version,
          department: Department.GENERAL,
          exam_subject_name,
          exam_subject_type: ExamSubjectType.MORAL_AND_MANNERS_EVALUATION,
        })),
      ]);
    },
  );

  const result = await prisma.$transaction(async (transaction) => {
    const createResult = await transaction.examSubject.createMany({
      data,
      skipDuplicates: true,
    });

    for (const examSubjectType of [
      ExamSubjectType.MAIN,
      ExamSubjectType.CO_CURRICULAR_ACTIVITIES,
      ExamSubjectType.MORAL_AND_MANNERS_EVALUATION,
    ]) {
      const matchingSubjects = data.filter(
        (subject) => subject.exam_subject_type === examSubjectType,
      );
      await transaction.examSubject.updateMany({
        where: {
          OR: matchingSubjects.map(
            ({ class_id, section, version, exam_subject_name }) => ({
              class_id,
              section,
              version,
              department: Department.GENERAL,
              exam_subject_name,
            }),
          ),
        },
        data: { exam_subject_type: examSubjectType },
      });
    }

    return createResult;
  });

  console.log(`Exam subjects seeded. Created ${result.count} new entries.`);
};
