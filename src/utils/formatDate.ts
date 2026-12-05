/**
 * Converts a stored "MM-YYYY" string (e.g. "08-2026") into a readable label
 * such as "Aug 2026".
 */
function formatMonth(value: string): string {
    const parts = value.split("-");
    if (parts.length !== 2) return value;
    const month = parts[0];
    const year = parts[1];
    if (year.length !== 4) return value;
    const monthNumber = Number(month);
    const yearNumber = Number(year);
    if (!isDigits(month) || !isDigits(year)) return value;
    if (monthNumber < 1 || monthNumber > 12) return value;
    // Anything that isn't a well-formed "MM-YYYY" string is returned as-is,
    // so bad data stays visible instead of rendering "Invalid Date".
    return new Date(yearNumber, monthNumber - 1).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
    });
}

function isDigits(s: string): boolean {
    if (s.length === 0) return false;
    for (const ch of s) {
        if (ch < "0" || ch > "9") return false;
    }
    return true;
}

/**
 * Builds the date range label shown under a job or degree.
 *
 * Both arguments are optional because real-world data is incomplete:
 *   start + end  ->  "Aug 2023 - Apr 2025"
 *   start only   ->  "Aug 2026 - Present"   (an ongoing role)
 *   end only     ->  "May 2019"             (e.g. school, where only the year of completion matters)
 *   neither      ->  ""                
 */
export function formatRange(
    start?: string | null,
    end?: string | null
): string {
    if (start && end) return `${formatMonth(start)} - ${formatMonth(end)}`;
    if (start) return `${formatMonth(start)} - Present`;
    if (end) return formatMonth(end);
    return "";
}