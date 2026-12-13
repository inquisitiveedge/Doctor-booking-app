// Slot maths, all in the clinic's timezone (Vercel servers run in UTC).

export const CLINIC_TZ = process.env.CLINIC_TIMEZONE || "Asia/Kolkata";
export const OPEN_HOUR = 9;
export const CLOSE_HOUR = 17;
export const SLOT_MINUTES = 15;

function parts(date: Date, tz: string) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  return {
    y: Number(p.year),
    m: Number(p.month),
    d: Number(p.day),
    h: Number(p.hour),
    mi: Number(p.minute),
    s: Number(p.second),
  };
}

// Offset of tz from UTC at a given instant, in ms.
function offsetMs(date: Date, tz: string) {
  const p = parts(date, tz);
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - date.getTime();
}

// "Wall clock" time in the clinic -> real instant.
function clinicTime(y: number, m: number, d: number, h: number, mi: number, tz: string) {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const first = guess - offsetMs(new Date(guess), tz);
  return new Date(guess - offsetMs(new Date(first), tz));
}

/** Today's date in the clinic, as YYYY-MM-DD. */
export function clinicToday(tz = CLINIC_TZ) {
  const p = parts(new Date(), tz);
  return `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`;
}

export function isValidDay(day: string | undefined): day is string {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** All slot start times for a clinic-local day that are still in the future. */
export function futureSlots(day: string, tz = CLINIC_TZ): Date[] {
  const [y, m, d] = day.split("-").map(Number);
  const now = Date.now();
  const out: Date[] = [];
  for (let min = OPEN_HOUR * 60; min < CLOSE_HOUR * 60; min += SLOT_MINUTES) {
    const t = clinicTime(y, m, d, Math.floor(min / 60), min % 60, tz);
    if (t.getTime() > now) out.push(t);
  }
  return out;
}

/** True if this instant is a real slot (on the 15-min grid, within hours, in the future). */
export function isBookableSlot(iso: string, tz = CLINIC_TZ) {
  const t = new Date(iso);
  if (Number.isNaN(t.getTime()) || t.getTime() <= Date.now()) return false;
  const p = parts(t, tz);
  const min = p.h * 60 + p.mi;
  return p.s === 0 && p.mi % SLOT_MINUTES === 0 && min >= OPEN_HOUR * 60 && min < CLOSE_HOUR * 60;
}

export function formatTime(t: Date, tz = CLINIC_TZ) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(t);
}

export function formatDay(t: Date, tz = CLINIC_TZ) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: tz,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(t);
}

export function dayOf(t: Date, tz = CLINIC_TZ) {
  const p = parts(t, tz);
  return `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`;
}
