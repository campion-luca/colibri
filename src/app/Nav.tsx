import { HOME_HREF, hrefOf } from '../lib/route.ts';
import { MODULES } from '../modules/registry.ts';
import { HomeIcon, type Icon } from '../ui/icons.tsx';

/**
 * Menù dell'app, uno solo: colonna fissa a sinistra su desktop, barra in basso su mobile.
 * Le voci vengono dal registro dei moduli.
 */
export function Nav({ activeId }: { activeId: string | null }) {
  return (
    <nav
      aria-label="Sezioni"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-card/15 bg-bg pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] md:inset-y-0 md:right-auto md:w-(--sidebar) md:overflow-y-auto md:border-t-0 md:border-r md:pt-[env(safe-area-inset-top)]"
    >
      <p className="hidden px-6 pt-8 pb-5 font-serif text-2xl md:block">Luca OS</p>
      <ul className="flex h-[59px] items-stretch py-1 md:h-auto md:flex-col md:gap-1 md:px-3 md:py-0 md:pb-6">
        <NavItem href={HOME_HREF} label="Home" Icon={HomeIcon} on={activeId === null} />
        {MODULES.map((m) => (
          <NavItem
            key={m.id}
            href={hrefOf(m.id)}
            label={m.label}
            shortLabel={m.shortLabel}
            Icon={m.Icon}
            on={activeId === m.id}
          />
        ))}
      </ul>
    </nav>
  );
}

function NavItem({
  href,
  label,
  shortLabel = label,
  Icon,
  on,
}: {
  href: string;
  label: string;
  shortLabel?: string;
  Icon: Icon;
  on: boolean;
}) {
  return (
    <li className="min-w-0 flex-1 md:flex-none">
      <a
        href={href}
        aria-label={label}
        aria-current={on ? 'page' : undefined}
        className={`flex h-full flex-col items-center justify-center gap-1 rounded-control text-[10px] font-medium -outline-offset-4 md:h-11 md:flex-row md:justify-start md:gap-3 md:px-3 md:text-[15px] ${
          on ? 'bg-card text-ink' : 'text-mist hover:text-card'
        }`}
      >
        <Icon />
        <span className="md:hidden">{shortLabel}</span>
        <span className="hidden md:inline">{label}</span>
      </a>
    </li>
  );
}
