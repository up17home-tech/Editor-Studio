import type { ReactNode } from "react";

export type IconName =
  | "pin"
  | "target"
  | "calendar"
  | "phone"
  | "chat"
  | "mail"
  | "headset"
  | "star"
  | "cart"
  | "mic"
  | "bolt"
  | "gear"
  | "check"
  | "arrow"
  | "heart"
  | "comment"
  | "share"
  | "home"
  | "search"
  | "plus"
  | "play"
  | "user"
  | "camera"
  | "dots"
  | "chevronLeft"
  | "layers"
  | "bell"
  | "file"
  | "clock"
  | "sparkle";

const paths: Record<IconName, ReactNode> = {
  pin: (
    <>
      <path d="M12 21.2s7-6.3 7-11.2a7 7 0 1 0-14 0c0 4.9 7 11.2 7 11.2Z" />
      <circle cx="12" cy="9.8" r="2.6" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <circle cx="12" cy="12" r="4.4" />
      <circle cx="12" cy="12" r="0.9" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.4" y="5" width="17.2" height="15.6" rx="3.2" />
      <path d="M8 3.2v3.6M16 3.2v3.6M3.4 10h17.2" />
      <path d="M8 14h2.4M13.6 14H16M8 17.4h2.4" />
    </>
  ),
  phone: (
    <path d="M6.6 3.6h3.1l1.5 4.1-2.1 1.5a12.2 12.2 0 0 0 5.7 5.7l1.5-2.1 4.1 1.5v3.1a2.1 2.1 0 0 1-2.3 2.1A17.2 17.2 0 0 1 4.5 5.9a2.1 2.1 0 0 1 2.1-2.3Z" />
  ),
  chat: (
    <>
      <path d="M20.8 11.6a8.3 8.3 0 0 1-12 7.4L4 20.4l1.4-4.8a8.3 8.3 0 1 1 15.4-4Z" />
      <path d="M8.6 11.4h.01M12 11.4h.01M15.4 11.4h.01" />
    </>
  ),
  mail: (
    <>
      <rect x="2.8" y="4.8" width="18.4" height="14.4" rx="3.2" />
      <path d="m4.4 7.6 7.6 5.3 7.6-5.3" />
    </>
  ),
  headset: (
    <>
      <path d="M4.2 13.4v-1.1a7.8 7.8 0 0 1 15.6 0v1.1" />
      <rect x="2.4" y="12.8" width="4.2" height="6.4" rx="2.1" />
      <rect x="17.4" y="12.8" width="4.2" height="6.4" rx="2.1" />
      <path d="M19.5 19.2v.4a3 3 0 0 1-3 3h-3.2" />
    </>
  ),
  star: (
    <path d="m12 3.4 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3.4Z" />
  ),
  cart: (
    <>
      <circle cx="9.4" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
      <path d="M2.8 3.4h2.3l2.2 11.3a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 2-1.6L21.2 7H6.2" />
    </>
  ),
  mic: (
    <>
      <rect x="8.8" y="2.8" width="6.4" height="11.4" rx="3.2" />
      <path d="M4.8 11.4a7.2 7.2 0 0 0 14.4 0M12 18.6v3" />
    </>
  ),
  bolt: <path d="M13.2 2.4 4.6 13.9h6.3l-1 7.7 8.6-11.5h-6.3l1-7.7Z" />,
  gear: (
    <>
      <circle cx="12" cy="12" r="3.3" />
      <path d="M12 2.6v3M12 18.4v3M2.6 12h3M18.4 12h3M5.4 5.4l2.1 2.1M16.5 16.5l2.1 2.1M18.6 5.4l-2.1 2.1M7.5 16.5l-2.1 2.1" />
    </>
  ),
  check: <path d="m4.6 12.4 4.9 4.9L19.6 6.6" />,
  arrow: <path d="M4.2 12h15.2M13 5.6l6.4 6.4-6.4 6.4" />,
  heart: (
    <path d="M12 20.4s-8.4-4.7-8.4-10.4a4.6 4.6 0 0 1 8.4-2.7 4.6 4.6 0 0 1 8.4 2.7c0 5.7-8.4 10.4-8.4 10.4Z" />
  ),
  comment: (
    <path d="M20.8 11.6a8.3 8.3 0 0 1-12.1 7.3L4 20.4l1.4-4.6a8.3 8.3 0 1 1 15.4-4.2Z" />
  ),
  share: <path d="M21 3.4 3.4 10.2l7 2.4 2.4 7L21 3.4Z" />,
  home: <path d="m3.6 10.4 8.4-7 8.4 7v9.2a1.4 1.4 0 0 1-1.4 1.4H5a1.4 1.4 0 0 1-1.4-1.4v-9.2Z" />,
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m15.8 15.8 5 5" />
    </>
  ),
  plus: <path d="M12 4.6v14.8M4.6 12h14.8" />,
  play: <path d="M8.4 4.6 19.4 12 8.4 19.4V4.6Z" />,
  user: (
    <>
      <circle cx="12" cy="8.2" r="4" />
      <path d="M4.4 20.4a7.6 7.6 0 0 1 15.2 0" />
    </>
  ),
  camera: (
    <>
      <rect x="2.8" y="6.4" width="18.4" height="13.2" rx="3.4" />
      <path d="M8.4 6.4 9.8 3.6h4.4l1.4 2.8" />
      <circle cx="12" cy="12.8" r="3.4" />
    </>
  ),
  dots: (
    <>
      <circle cx="5.2" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="18.8" cy="12" r="1" />
    </>
  ),
  chevronLeft: <path d="m14.8 5.4-6.6 6.6 6.6 6.6" />,
  layers: (
    <>
      <path d="m12 3.2 8.8 4.6L12 12.4 3.2 7.8 12 3.2Z" />
      <path d="m3.2 12.2 8.8 4.6 8.8-4.6M3.2 16.4l8.8 4.6 8.8-4.6" />
    </>
  ),
  bell: (
    <>
      <path d="M18.4 9.2a6.4 6.4 0 0 0-12.8 0c0 6-2.4 7.6-2.4 7.6h17.6s-2.4-1.6-2.4-7.6Z" />
      <path d="M10 20.4a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  file: (
    <>
      <path d="M13.8 2.8H6.6a2 2 0 0 0-2 2v14.4a2 2 0 0 0 2 2h10.8a2 2 0 0 0 2-2V8.4l-5.6-5.6Z" />
      <path d="M13.6 3v5.6h5.6M8 14h8M8 17.4h5.4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.8" />
      <path d="M12 6.8V12l3.8 2.2" />
    </>
  ),
  sparkle: (
    <path d="M12 2.8c.7 5 1.6 6.1 6.8 6.8-5.2.7-6.1 1.8-6.8 6.8-.7-5-1.6-6.1-6.8-6.8 5.2-.7 6.1-1.8 6.8-6.8ZM19 15.6c.4 2.4.8 2.9 3.2 3.4-2.4.4-2.8.9-3.2 3.4-.4-2.5-.8-3-3.2-3.4 2.4-.5 2.8-1 3.2-3.4Z" />
  ),
};

type Props = {
  readonly name: IconName;
  readonly size?: number;
  readonly color?: string;
  readonly strokeWidth?: number;
  readonly filled?: boolean;
};

export const Icon: React.FC<Props> = ({
  name,
  size = 20,
  color = "currentColor",
  strokeWidth = 1.9,
  filled = false,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? color : "none"}
      stroke={filled ? "none" : color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: "block", flexShrink: 0 }}
    >
      {paths[name]}
    </svg>
  );
};
