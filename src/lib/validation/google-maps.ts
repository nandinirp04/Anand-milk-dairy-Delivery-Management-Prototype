export function isValidGoogleMapsUrl(value: string) {
  try {
    const url = new URL(value.trim());
    const hostname = url.hostname.toLowerCase();
    const validHost = hostname === "maps.google.com" || hostname === "maps.app.goo.gl" || hostname === "goo.gl" ||
      hostname === "google.com" || hostname === "www.google.com" || hostname.endsWith(".google.com");
    const validPath = /(^|\/)maps(\/|$)/i.test(url.pathname) || hostname === "maps.google.com" || hostname === "maps.app.goo.gl" || hostname === "goo.gl";
    return url.protocol === "https:" && validHost && validPath;
  } catch {
    return false;
  }
}
