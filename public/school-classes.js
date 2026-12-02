export const schoolGrades = [8, 9];
export const schoolClasses = schoolGrades.flatMap(grade =>
  Array.from({length: grade === 8 ? 7 : 8}, (_, index) => `${grade}/${index + 1}`)
);

export function classGrade(className) {
  return schoolClasses.includes(className) ? Number(className[0]) : null;
}
