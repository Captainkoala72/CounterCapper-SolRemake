import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function IconBase({ size = 20, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const Sparkles = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M11.2 2.7a.85.85 0 0 1 1.6 0l1.1 5.1a2.7 2.7 0 0 0 2.1 2.1l5.1 1.1a.85.85 0 0 1 0 1.6L16 13.7a2.7 2.7 0 0 0-2.1 2.1l-1.1 5.1a.85.85 0 0 1-1.6 0l-1.1-5.1A2.7 2.7 0 0 0 8 13.7l-5.1-1.1a.85.85 0 0 1 0-1.6L8 9.9a2.7 2.7 0 0 0 2.1-2.1Z" />
    <path d="M19 2v4M21 4h-4" />
  </IconBase>
);

export const ArrowRight = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </IconBase>
);

export const Search = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </IconBase>
);

export const Brain = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M9.5 4.5A3 3 0 0 0 4 6a3 3 0 0 0 .7 5.9A3.5 3.5 0 0 0 9 17.3V21" />
    <path d="M14.5 4.5A3 3 0 0 1 20 6a3 3 0 0 1-.7 5.9 3.5 3.5 0 0 1-4.3 5.4V21M12 4v17M8 8h4M12 12h4M8 16h4" />
  </IconBase>
);

export const Shield = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="m9 12 2 2 4-4" />
  </IconBase>
);

export const Send = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </IconBase>
);

export const Plus = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 5v14M5 12h14" />
  </IconBase>
);

export const MessageSquare = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
  </IconBase>
);

export const Sliders = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />
  </IconBase>
);

export const X = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M18 6 6 18M6 6l12 12" />
  </IconBase>
);

export const LogOut = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M10 17l5-5-5-5M15 12H3M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
  </IconBase>
);

export const Trash = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v5M14 11v5" />
  </IconBase>
);

export const Clock = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </IconBase>
);

export const ExternalLink = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </IconBase>
);

export const Menu = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </IconBase>
);

export const ChevronDown = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m6 9 6 6 6-6" />
  </IconBase>
);

export const Target = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1" />
  </IconBase>
);

export const Globe = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3" />
  </IconBase>
);

export const Check = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m5 12 4 4L19 6" />
  </IconBase>
);
