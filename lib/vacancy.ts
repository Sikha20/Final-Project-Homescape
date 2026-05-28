export const MAX_VACANCY_NOTICE_DAYS = 180;
export const MAX_VACANCY_NOTES_LENGTH = 300;

export function getPropertyTitle(category: string, location: string, noOfRooms?: number | null) {
  const categoryLabel = category.replace(/_/g, " ").toLowerCase();
  const roomPrefix = noOfRooms && noOfRooms > 0 ? `${noOfRooms}BHK ` : "";
  return `${roomPrefix}${toTitleCase(categoryLabel)} in ${location}`;
}

export function getDaysUntilVacancy(date: Date | string) {
  const target = new Date(date).getTime();
  return Math.max(0, Math.ceil((target - Date.now()) / 86400000));
}

export function formatVacancyDate(date: Date | string, locale = "en-NP") {
  return new Date(date).toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getVacancyCountdownLabel(days: number) {
  if (days === 0) return "Available now";
  return `Available in ${days} day${days === 1 ? "" : "s"}`;
}

export function getVacancyBadge(days: number) {
  if (days === 0) {
    return {
      label: "Available Now",
      className: "bg-green-100 text-green-700 border-green-200",
    };
  }

  if (days <= 7) {
    return {
      label: "Available Soon",
      className: "bg-orange-100 text-orange-700 border-orange-200",
    };
  }

  return {
    label: "Upcoming Vacancy",
    className: "bg-[#789274]/10 text-[#789274] border-[#789274]/20",
  };
}

export function getPosterBadge(postedBy: string) {
  return postedBy === "TENANT"
    ? {
        label: "Tenant Notice",
        className: "bg-blue-100 text-blue-700 border-blue-200",
      }
    : {
        label: "Landlord Posted",
        className: "bg-slate-100 text-slate-700 border-slate-200",
      };
}

function toTitleCase(value: string) {
  return value.replace(/\b\w/g, (match) => match.toUpperCase());
}
