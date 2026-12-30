const TO_NINETEEN = [
  ..."one two three four five six seven eight nine ten eleven twelve thirteen".split(" "),
  ..."fourteen fifteen sixteen seventeen eighteen nineteen".split(" "),
];
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");

/** The words for 1 to 1000 as US schools teach them: no "and", and a hyphen in "forty-two". */
export function numberWords(n: number): string {
  if (n === 1000) return "one thousand";
  if (n >= 100) {
    const hundreds = `${numberWords(Math.floor(n / 100))} hundred`;
    return n % 100 ? `${hundreds} ${numberWords(n % 100)}` : hundreds;
  }
  if (n < 20) return TO_NINETEEN[n - 1];
  const tens = TENS[Math.floor(n / 10) - 2];
  return n % 10 ? `${tens}-${numberWords(n % 10)}` : tens;
}
