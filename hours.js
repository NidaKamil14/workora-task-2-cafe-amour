
export const HOURS = [
  { open: '08:00', close: '14:00' },   // Sunday
  { open: '07:30', close: '21:00' },   // Monday
  null,                                // Tuesday: closed
  { open: '07:30', close: '21:00' },   // Wednesday
  { open: '07:30', close: '21:00' },   // Thursday
  { open: '07:30', close: '23:00' },   // Friday
  { open: '08:00', close: '23:00' },   // Saturday
];

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const SOON = 30;                 // "Closing soon" in the last 30 minutes

// '21:00' becomes '9:00 pm', '07:30' becomes '7:30 am', '12:00' is '12:00 pm' and '00:15' is '12:15 am'.
export function formatTime(time) {
  const [h, m] = time.split(':').map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

export function toMinutes(time) {
  if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(time)) {
    throw new Error('Invalid time');
  }

  const [hours, minutes] = time.split(':').map(Number);

  return hours * 60 + minutes;
}

export function isOpen(hours, date) {
  const today = hours[date.getDay()];

  if (today === null) {
    return false;
  }

  const currentMinutes = date.getHours() * 60 + date.getMinutes();
  const openingMinutes = toMinutes(today.open);
  const closingMinutes = toMinutes(today.close);

  return currentMinutes >= openingMinutes &&
         currentMinutes < closingMinutes;
}


export function statusText(hours, date) {
  if (isOpen(hours, date)) {
    const closingTime = hours[date.getDay()].close;
    const closingMinutes = toMinutes(closingTime);
    const currentMinutes = date.getHours() * 60 + date.getMinutes();

    if (closingMinutes - currentMinutes <= SOON) {
      return `Closing soon, at ${formatTime(closingTime)}`;
    }

    return `Open now, until ${formatTime(closingTime)}`;
  }

  for (let offset = 0; offset <= 7; offset++) {
    const day = (date.getDay() + offset) % 7;
    const openingHours = hours[day];

    if (openingHours === null) {
      continue;
    }

    const openingMinutes = toMinutes(openingHours.open);
    const currentMinutes = date.getHours() * 60 + date.getMinutes();

    if (offset === 0 && openingMinutes <= currentMinutes) {
      continue;
    }

    const openingTime = formatTime(openingHours.open);

    if (offset === 0) {
      return `Closed now, opens at ${openingTime}`;
    }

    if (offset === 1) {
      return `Closed now, opens tomorrow at ${openingTime}`;
    }

    return `Closed now, opens ${DAY_NAMES[day]} at ${openingTime}`;
  }

  return 'Closed for now';
}
