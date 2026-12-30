import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cardCls } from "../ui";
import { PAGE_NAV } from "../nav.jsx";

export default function ManagePages() {
  return (
    <section className="flex flex-col items-center gap-4">
      {PAGE_NAV.filter((p) => ["/home", "/about", "/contact"].includes(p.path)).map(({ path, label, icon: Icon }) => (
        <Link
          key={path}
          to={path}
          className={`${cardCls} flex w-full items-center gap-4 p-6 transition hover:shadow-lg sm:w-[90%]`}
        >
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#2d5a6f] text-white">
            <Icon size={26} aria-hidden="true" />
          </span>
          <span className="flex-1 text-lg font-bold text-[#1b3440]">{label}</span>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#e3eff5] text-[#2d5a6f]">
            <ChevronRight size={20} aria-hidden="true" />
          </span>
        </Link>
      ))}
    </section>
  );
}
