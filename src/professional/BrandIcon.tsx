import type { Brand } from "./data";

type BrandIconProps = {
  brand: Brand;
  size?: number;
};

export function BrandIcon({ brand, size = 22 }: BrandIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true as const
  };

  switch (brand) {
    case "github":
      return (
        <svg {...common}>
          <path
            fill="#181717"
            d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.24-1.62-1.24-1.62-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 .1.74 2.03 3.28 1.42.1-.73.39-1.23.7-1.51-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.16-3-.12-.28-.5-1.42.11-2.96 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.16 1.78 1.16 3 0 4.29-2.61 5.23-5.1 5.51.4.35.75 1.02.75 2.06v3.05c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"
          />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <path
            fill="#0A66C2"
            d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.55V9h3.57v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.23 0Z"
          />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="instagram-brand-gradient" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#FFB800" />
              <stop offset=".48" stopColor="#F00075" />
              <stop offset="1" stopColor="#7846D8" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#instagram-brand-gradient)" />
          <rect x="6" y="6" width="12" height="12" rx="3.5" fill="none" stroke="#fff" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="3" fill="none" stroke="#fff" strokeWidth="1.8" />
          <circle cx="17.2" cy="6.9" r="1.1" fill="#fff" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg {...common}>
          <path
            fill="#25D366"
            d="M20.5 3.5A11.8 11.8 0 0 0 2 17.7L.7 23.3l5.7-1.5A11.8 11.8 0 0 0 20.5 3.5ZM12 21a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.4.9.9-3.3-.2-.4A9.8 9.8 0 1 1 12 21Zm5.4-7.3c-.3-.2-1.7-.9-2-.9s-.5-.2-.7.2-.8.9-1 1.1-.4.2-.7.1a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.7l.5-.5.3-.6c.1-.2 0-.4 0-.6l-.9-2.1c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.6.1-.9.4s-1.2 1.2-1.2 2.8 1.2 3.2 1.4 3.4a11 11 0 0 0 4.2 3.7c.6.3 1.1.5 1.5.6.6.2 1.2.2 1.7.1.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4s-.2-.2-.5-.4Z"
          />
        </svg>
      );
    case "gmail":
      return (
        <svg {...common}>
          <path fill="#4285F4" d="M3 6.5v11A2.5 2.5 0 0 0 5.5 20H7V9.2L3 6.5Z" />
          <path fill="#34A853" d="M17 20h1.5A2.5 2.5 0 0 0 21 17.5v-11l-4 2.7V20Z" />
          <path fill="#EA4335" d="M7 9.2 12 13l5-3.8V5.5l-5 3.8-5-3.8v3.7Z" />
          <path fill="#C5221F" d="M3 6.5V5.8A2.8 2.8 0 0 1 7.5 3.6L12 7l4.5-3.4A2.8 2.8 0 0 1 21 5.8v.7l-4 2.7-5-3.8-5 3.8-4-2.7Z" />
        </svg>
      );
  }
}
