// The Google Apps Script web app behind every contact form on the site: it
// appends a row (name, email, message, timestamp) to the contact sheet.
export const CONTACT_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycby1g-FlG1YnnTpPQM7NTo0ZPAPew0v1EJ917eY1jWIfn13UOxYwfqxwD01uhOLUnQeDjQ/exec";

export async function sendContact(name: string, email: string, message: string) {
  const url = `${CONTACT_SCRIPT_URL}?name=${encodeURIComponent(name)}&email=${encodeURIComponent(
    email
  )}&message=${encodeURIComponent(message)}&timestamp=${encodeURIComponent(new Date().toISOString())}`;
  // Apps Script doesn't send CORS headers, so the response can't be read;
  // a network failure still throws.
  await fetch(url, { method: "GET", mode: "no-cors", cache: "no-cache" });
}
