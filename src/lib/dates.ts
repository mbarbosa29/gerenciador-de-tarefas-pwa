const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const SAO_PAULO_TZ = "America/Sao_Paulo";

export function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE_RE.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

function getTodayIsoInSaoPaulo(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SAO_PAULO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";

  return `${year}-${month}-${day}`;
}

function addDaysToIso(isoDate: string, days: number): string {
  const match = ISO_DATE_RE.exec(isoDate);
  if (!match) return isoDate;

  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days),
  );
  const year = String(date.getUTCFullYear());
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDueDatePtBR(isoDate: string | null): {
  label: string;
  isOverdue: boolean;
  isToday: boolean;
} | null {
  if (!isoDate) return null;
  const match = ISO_DATE_RE.exec(isoDate);
  if (!match) return null;

  const year = match[1];
  const month = match[2];
  const day = match[3];
  const formatted = `${day}/${month}/${year}`;

  const today = getTodayIsoInSaoPaulo();
  const tomorrow = addDaysToIso(today, 1);
  const yesterday = addDaysToIso(today, -1);

  if (isoDate === today) {
    return { label: "Hoje", isOverdue: false, isToday: true };
  }
  if (isoDate === tomorrow) {
    return { label: "Amanhã", isOverdue: false, isToday: false };
  }
  if (isoDate === yesterday) {
    return { label: "Ontem", isOverdue: true, isToday: false };
  }

  return {
    label: formatted,
    isOverdue: isoDate < today,
    isToday: false,
  };
}
