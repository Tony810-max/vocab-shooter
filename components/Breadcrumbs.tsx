import Link from "next/link";
import clsx from "clsx";

export interface Crumb {
  name: string;
  href?: string;
}

/** Breadcrumb điều hướng (semantic nav + ol). Mục cuối là trang hiện tại. */
export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumb">
      <ol>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li
              key={item.name}
              className={clsx(isLast && "current")}
              aria-current={isLast ? "page" : undefined}
            >
              {item.href && !isLast ? <Link href={item.href}>{item.name}</Link> : item.name}
              {!isLast && <span aria-hidden="true"> / </span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
