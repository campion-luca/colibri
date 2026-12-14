import type { ComponentType, ReactNode } from 'react';

export type Icon = ComponentType;

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5 flex-none fill-none stroke-current stroke-[1.75] [stroke-linecap:round] [stroke-linejoin:round]"
    >
      {children}
    </svg>
  );
}

export const HomeIcon: Icon = () => (
  <Svg>
    <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
    <path d="M10 20v-6h4v6" />
  </Svg>
);

export const TodoIcon: Icon = () => (
  <Svg>
    <path d="M4 6.5l1.5 1.5L8 5M4 16.5L5.5 18 8 15" />
    <path d="M12 6.5h8M12 16.5h8" />
  </Svg>
);

export const BudgetIcon: Icon = () => (
  <Svg>
    <path d="M18 6.5A7 7 0 1 0 18 17.5" />
    <path d="M4 10.5h9M4 13.5h9" />
  </Svg>
);

export const ScorteIcon: Icon = () => (
  <Svg>
    <path d="M4 8l8-4 8 4v8l-8 4-8-4z" />
    <path d="M4 8l8 4 8-4M12 12v8" />
  </Svg>
);

export const RoutineIcon: Icon = () => (
  <Svg>
    <path d="M5 11a7 7 0 0 1 12-4l2 2M19 13a7 7 0 0 1-12 4l-2-2" />
    <path d="M19 4v5h-5M5 20v-5h5" />
  </Svg>
);

export const TempiIcon: Icon = () => (
  <Svg>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 7.5V12l3 2" />
  </Svg>
);

export const CalendarioIcon: Icon = () => (
  <Svg>
    <rect x="4" y="5" width="16" height="15" rx="2" />
    <path d="M4 10h16M8 3v4M16 3v4" />
  </Svg>
);

export const ImpostazioniIcon: Icon = () => (
  <Svg>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </Svg>
);
