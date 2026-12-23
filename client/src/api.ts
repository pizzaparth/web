/** False when the site is built without its server, as on Vercel (see vercel.json). */
export const hasApi = !import.meta.env.VITE_NO_API;
