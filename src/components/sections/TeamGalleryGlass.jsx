import { forwardRef, useState } from "react";

const getMemberImage = (member) => {
  const image = member.image ?? member.img;
  return typeof image === "string" ? image : image?.secure_url ?? "";
};

export const TeamGlassCard = forwardRef(function TeamGlassCard(
  { member, animDelay = 0, cardWidth },
  ref
) {
  const [open, setOpen] = useState(false);
  const photo = getMemberImage(member);
  const initials = (member.name || "").split(" ").map((word) => word[0]).join("").slice(0, 2);

  return (
    <article
      ref={ref}
      tabIndex={0}
      className="team-card animate-team-card group relative aspect-[4/5] shrink-0 cursor-pointer overflow-hidden rounded-[14px] bg-[#111] shadow-sm outline-none transition duration-300 hover:z-10 hover:-translate-y-2 focus-visible:ring-4 focus-visible:ring-primary/40 motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:rounded-[18px]"
      style={{ animationDelay: `${animDelay}ms`, width: cardWidth }}
      onClick={(event) => {
        if (event.target.closest("a")) return;
        setOpen((value) => !value);
      }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setOpen((value) => !value);
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      {!photo && <div className="absolute inset-0 grid place-items-center text-6xl font-extrabold text-white/90">{initials}</div>}
      {photo && (
          <div
            className="photo absolute inset-0 overflow-hidden rounded-[inherit] [transform-style:preserve-3d] transition-transform duration-150 ease-out will-change-transform motion-reduce:transition-none"
            onMouseMove={(event) => {
              const rect = event.currentTarget.parentElement?.getBoundingClientRect();
              if (!rect.width || !rect.height) return;
              const x = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5));
              const y = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5));
              event.currentTarget.style.transform = `perspective(900px) scale(1.06) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
            }}
            onMouseLeave={(event) => { event.currentTarget.style.transform = ""; }}
          >
            <img
              src={photo}
              alt={member.name}
              className={`absolute inset-0 h-full w-full object-cover object-[center_25%] transition-[transform,filter] duration-300 ease-out motion-reduce:transition-none ${open ? "scale-[1.08] blur-[2px] brightness-[.6]" : "group-hover:scale-[1.08] group-hover:blur-[2px] group-hover:brightness-[.6] group-focus-visible:scale-[1.08] group-focus-visible:blur-[2px] group-focus-visible:brightness-[.6]"}`}
              loading="lazy"
            />
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-[60%] z-10 w-[40%] skew-x-[-15deg] bg-[linear-gradient(100deg,transparent,rgba(255,255,255,.35),transparent)] transition-[left] duration-[550ms] group-hover:left-[130%] group-focus-visible:left-[130%]" />
          </div>
      )}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2/3 bg-[linear-gradient(to_top,rgba(0,0,0,.88),rgba(0,0,0,.42)_55%,transparent)] md:hidden" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-3 pb-3 pt-10 text-left text-white md:hidden">
        <h3 className="text-[16px] font-bold leading-tight tracking-tight [text-shadow:0_1px_4px_rgba(0,0,0,.9)]">{member.name}</h3>
        <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[.1em] text-sky-300 [text-shadow:0_1px_3px_rgba(0,0,0,.9)]">{member.role}</p>
        {member.description && <p className="mt-1.5 line-clamp-2 text-[10px] leading-[1.35] text-white/95 [text-shadow:0_1px_3px_rgba(0,0,0,.9)]">{member.description}</p>}
        {Array.isArray(member.skills) && member.skills.length > 0 && (
          <div className="mt-1.5 flex flex-wrap items-start gap-x-2.5 gap-y-1">
            {member.skills.slice(0, 3).map((skill, index) => <span key={`${skill}-${index}`} className="w-fit max-w-full border-b border-white/50 pb-0.5 text-[9px] font-medium leading-tight text-white">{skill}</span>)}
          </div>
        )}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 hidden bg-[linear-gradient(180deg,rgba(0,0,0,.22),rgba(0,0,0,.72))] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 md:block" />
      <div className={`pointer-events-none absolute inset-0 z-20 hidden flex-col items-start justify-end p-6 pb-7 text-left text-white transition-[opacity,transform] duration-300 ease-out md:flex motion-reduce:transition-none ${open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"}`}>
        <h3 className="text-xl font-extrabold tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,.5)]">{member.name}</h3>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[.12em] text-sky-200">{member.role}</p>
        {member.description && <p className="mt-4 max-w-[95%] text-xs leading-relaxed text-white/85 line-clamp-3">{member.description}</p>}
        {Array.isArray(member.skills) && member.skills.length > 0 && (
          <div className="mt-3 flex w-full max-w-[340px] flex-wrap items-start gap-x-3 gap-y-2">
            {member.skills.map((skill, index) => <span key={`${skill}-${index}`} className="w-fit max-w-full border-b border-white/25 pb-1 text-[10px] font-medium leading-snug tracking-wide text-white/90">{skill}</span>)}
          </div>
        )}
        {(member.linkedin || member.email) && (
          <div className="pointer-events-auto mt-5 flex gap-2">
            {member.linkedin && (
              <a href={member.linkedin} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-black">
                LinkedIn
              </a>
            )}
            {member.email && (
              <a href={`mailto:${member.email}`} className="rounded-lg border border-slate-900/25 bg-white/50 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-white/80">
                Email
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
});

export default function TeamGalleryGlass({ members = [] }) {
  return (
    <section className="mx-auto w-full max-w-[1100px] px-5 py-10">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {members.map((member, index) => (
          <TeamGlassCard key={member.id} member={member} animDelay={index * 80} />
        ))}
      </div>
    </section>
  );
}
