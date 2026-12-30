export const targets = [
  {
    name: 'Vela Minor',
    code: 'VM',
    type: 'Binary star',
    rise: -6,
    set: 20,
    height: 68,
    bearing: 75,
    color: '#a9eabe',
  },
  {
    name: 'Sable Arc',
    code: 'SA',
    type: 'Star cluster',
    rise: 1,
    set: 29,
    height: 79,
    bearing: 132,
    color: '#ebbd7d',
  },
  {
    name: 'Iris Drift',
    code: 'ID',
    type: 'Nebula',
    rise: 9,
    set: 37,
    height: 60,
    bearing: 32,
    color: '#c4a9ed',
  },
];
export const endOfNight = 32; // Quarter-hour slots after 20:00.
export const exposureSlots = [2, 3, 4];
export type Booking = { target: number; start: number; duration: number };
export function clock(slot: number) {
  const minutes = (((20 * 60 + slot * 15) % 1440) + 1440) % 1440;
  return (
    String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
  );
}
export function altitude(target: number, slot: number) {
  const { rise, set, height } = targets[target];
  return Math.sin(((slot - rise) / (set - rise)) * Math.PI) * height;
}
export function issue(booking: Booking, plan: readonly Booking[]) {
  const { start, duration, target } = booking;
  if (start + duration > endOfNight) return 'The exposure runs past the end of the shift.';
  if (start < targets[target].rise || start + duration > targets[target].set)
    return 'Target below the horizon during this exposure.';
  if (plan.some((b) => start < b.start + b.duration && start + duration > b.start))
    return 'Telescope already reserved during this exposure.';
  return '';
}
export function validPlan(value: unknown): value is Booking[] {
  if (!Array.isArray(value) || value.length > 16) return false;
  const checked: Booking[] = [];
  for (const entry of value) {
    if (
      !entry ||
      !Number.isInteger(entry.target) ||
      !targets[entry.target] ||
      !Number.isInteger(entry.start) ||
      entry.start < 0 ||
      !exposureSlots.includes(entry.duration) ||
      issue(entry, checked)
    )
      return false;
    checked.push(entry);
  }
  return true;
}
export function nextSlot(proposal: Booking, plan: readonly Booking[]) {
  for (let start = proposal.start + 1; start <= endOfNight - proposal.duration; start++) {
    if (!issue({ ...proposal, start }, plan)) return start;
  }
  return undefined;
}
