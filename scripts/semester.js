const ROMAN_SEMESTERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function calculateSemester(gradYear) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 7 = Aug, 8 = Sep, 11 = Dec
  const yearsLeft = gradYear - currentYear;

  // Sep-Dec (8..11): Odd sem | Jan-Aug (0..7): Even sem
  const isOddSem = month >= 8;
  const semNumber = isOddSem
    ? 2 * (4 - yearsLeft) + 1
    : 2 * (4 - yearsLeft);

  if (semNumber < 1 || semNumber > 8) return null;
  return {
    number: semNumber,
    roman: ROMAN_SEMESTERS[semNumber - 1]
  };
}
