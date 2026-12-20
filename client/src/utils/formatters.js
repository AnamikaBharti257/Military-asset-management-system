export const today = () => new Date().toISOString().slice(0, 10);

// Date-only fields (purchaseDate etc.): show in UTC so the day never shifts
export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
  });

// Real timestamps (createdAt): show in the user's local time
export const formatDateTime = (value) =>
  new Date(value).toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });

// "WRITTEN_OFF" -> "Written off"
export const formatLabel = (text) =>
  text.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());