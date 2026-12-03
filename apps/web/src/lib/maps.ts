/** Google Maps links built from a customer's shared live location (no API key needed). */
export const mapPinUrl = (lat: unknown, lng: unknown) =>
  `https://www.google.com/maps?q=${Number(lat)},${Number(lng)}`;
export const mapDirectionsUrl = (lat: unknown, lng: unknown) =>
  `https://www.google.com/maps/dir/?api=1&destination=${Number(lat)},${Number(lng)}`;
export const mapSearchUrl = (text: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`;
