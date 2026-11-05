const currentHost = typeof window !== "undefined" && window.location.hostname ? window.location.hostname : "localhost";
const PRIMARY_URL = import.meta.env.VITE_API_URL || `http://${currentHost}:5000/api`;
const FALLBACK_URL = `http://${currentHost === "localhost" ? "127.0.0.1" : currentHost}:5000/api`;

export async function apiRequest(path, options = {}) {
  const { headers = {}, ...restOptions } = options;
  const requestOptions = {
    ...restOptions,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  };

  let response;

  // Try primary URL first (localhost:5000)
  try {
    response = await fetch(`${PRIMARY_URL}${path}`, requestOptions);
  } catch (primaryErr) {
    // If localhost failed (common IPv6/Windows issue), try 127.0.0.1 immediately
    try {
      response = await fetch(`${FALLBACK_URL}${path}`, requestOptions);
    } catch (fallbackErr) {
      throw new Error(
        "Backend server connect nahi ho pa raha hai. Kripya check karein ki backend terminal me running hai (`cd backend; npm run dev`)."
      );
    }
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export { PRIMARY_URL as API_URL };
