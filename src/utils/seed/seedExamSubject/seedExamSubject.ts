import { Section, Version } from "#db-client";
import { prisma } from "../../../lib/prisma.js";

const commonExamSubjects = ["GENERAL_KNOWLEDGE", "SPOKEN_HOUR"];

const examSubjectsByClass = [
  {
    className: "PLAYGROUP",
    madrasha: ["ARABIC", "ENGLISH", "MATHEMATICS", "BENGALI"],
    school: ["ENGLISH", "MATHEMATICS", "BENGALI"],
  },
  {
    className: "NURSERY",
    madrasha: ["ARABIC", "ENGLISH", "MATHEMATICS", "BENGALI"],
    school: ["ENGLISH", "MATHEMATICS", "BENGALI"],
  },
  {
    className: "KINDERGARTEN",
    madrasha: ["ARABIC", "ENGLISH", "MATHEMATICS", "BENGALI"],
    school: ["ENGLISH", "MATHEMATICS", "BENGALI"],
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
      "LEARNING_WITH_HAPPINESS",
      "VOCATIONAL_EDUCATION",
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
      "LEARNING_WITH_HAPPINESS",
      "VOCATIONAL_EDUCATION",
      "RELIGION",
    ],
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
      "VOCATIONAL_EDUCATION",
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
      "VOCATIONAL_EDUCATION",
      "RELIGION",
    ],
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
      "RELIGION",
    ],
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
    ({ className, madrasha, school }) => {
      const classId = classIds.get(className);

      if (!classId) {
        throw new Error(`Class ${className} was not loaded for exam subject seeding.`);
      }

      return [
        {
          class_id: classId,
          section: Section.MADRASHA,
          version: Version.ARABIC,
          subjects: [...madrasha, ...commonExamSubjects],
        },
        {
          class_id: classId,
          section: Section.SCHOOL,
          version: Version.ENGLISH,
          subjects: [...school, ...commonExamSubjects],
        },
      ].flatMap(({ class_id, section, version, subjects }) =>
        subjects.map((exam_subject_name) => ({
          class_id,
          section,
          version,
          exam_subject_name,
        })),
      );
    },
  );

  const result = await prisma.examSubject.createMany({
    data,
    skipDuplicates: true,
  });

  console.log(`Exam subjects seeded. Created ${result.count} new entries.`);
};
