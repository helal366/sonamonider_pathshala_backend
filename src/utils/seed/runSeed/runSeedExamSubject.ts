import { prisma } from "../../../lib/prisma.js";
import { runSeedExamSubjects } from "../seedExamSubject/seedExamSubject.js";

const main = async () => {
  await prisma.$connect();
  await runSeedExamSubjects();
};

main()
  .catch((error) => {
    console.error("Exam subject seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });