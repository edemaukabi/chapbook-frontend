export function formatDate(dateStr: string): string {
  try {
    // Handle both ISO format and the API's custom format "03/31/2024, 10:00:00"
    const date = new Date(dateStr.includes("/") ? dateStr.replace(",", "") : dateStr);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function formatRelativeDate(dateStr: string): string {
  try {
    const date = new Date(dateStr.includes("/") ? dateStr.replace(",", "") : dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 30) return formatDate(dateStr);
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return "just now";
  } catch {
    return dateStr;
  }
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length).trimEnd() + "…";
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function apiErrorMessage(err: unknown, fallback: string): string {
  const response = (err as { response?: { status?: number; headers?: Record<string, string> } })?.response;
  if (response?.status !== 429) return fallback;
  const minutes = Math.ceil(Number(response.headers?.["retry-after"]) / 60);
  if (!minutes) return "You've done that too many times. Please try again later.";
  if (minutes > 90) return `You've done that too many times. Try again in about ${Math.round(minutes / 60)} hours.`;
  return `You've done that too many times. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}
