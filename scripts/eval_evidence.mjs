// Used by both the blind checker and the scorer. Never load the answer key here.
export function numberedRecords(source) {
  if (!source.startsWith("Record 1: ")) return [];
  return source.split(/\n(?=Record \d+: )/).map(line => line.replace(/^Record \d+: /, ""));
}

// A finding may cover a subset of records. Consume its entire quote array in
// order. Each group must reproduce one whole record, down to the punctuation.
export function reconstructedRecords(records, quotes) {
  if (!Array.isArray(quotes) || !quotes.length ||
      !quotes.every(q => typeof q === "string" && q.trim().length >= 10 && /[.!?]$/.test(q))) return [];
  const matched = [];
  let start = 0;
  for (const record of records) {
    let text = quotes[start];
    let end = start + 1;
    while (end < quotes.length && record.startsWith(text + " ")) {
      text += " " + quotes[end++];
    }
    if (text !== record) continue;
    matched.push(record);
    start = end;
    if (start === quotes.length) return matched;
  }
  return [];
}
