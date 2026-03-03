export function formatNoteDate(iso: string) {
    const d = new Date(iso);
    const now = new Date();

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfToday.getDate() - 1);

    if(d >= startOfToday) return "Today";
    if(d >= startOfYesterday) return "Yesterday";

    return d.toLocaleDateString(undefined, {month: "short", day: "numeric"});
}

export function formatLastEdited(dateString: string) {
    const date = new Date(dateString);
  
    const datePart = new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(date);
  
    const timePart = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
      .format(date)
      .toLowerCase(); // makes AM/PM → am/pm
  
    return `${datePart} at ${timePart}`;
  }