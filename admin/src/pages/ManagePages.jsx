import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cardCls } from "../ui";
import { PAGE_NAV } from "../nav.jsx";

export default function ManagePages() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[32px] font-bold leading-tight text-[#1b3440]">Manage Pages</h1>
        <p className="mt-1 text-sm text-[#4f6977]">Choose a page, then edit its sections.</p>
      </div>
      <section className="flex flex-wrap items-start gap-5">
        {PAGE_NAV.filter((p) => ["/home", "/about", "/contact"].includes(p.path)).map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={`${cardCls} flex w-full items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-lg sm:w-[45%]`}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#2d5a6f] text-white">
              <Icon size={18} aria-hidden="true" />
            </span>
            <span className="flex-1 text-base font-bold text-[#1b3440]">{label}</span>
            <ChevronRight size={18} className="text-[#81939c]" aria-hidden="true" />
          </Link>
        ))}
      </section>
    </div>
  );
}
