import { forwardRef, useState } from "react";
import { TeamData } from "../../constants/HomeData.js";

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

  return (
    <article
      ref={ref}
      tabIndex={0}
      onClick={(event) => {
        if (event.target.closest("a")) return;
        setOpen((value) => !value);
      }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return;
        event.preventDefault();
        setOpen((value) => !value);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      className="team-card animate-team-card group relative aspect-[3/4] shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-bg-section shadow-md outline-none transition duration-300 hover:z-10 hover:scale-[1.04] hover:shadow-2xl focus-visible:ring-4 focus-visible:ring-primary/40 motion-reduce:transition-none motion-reduce:hover:scale-100"
      style={{ animationDelay: `${animDelay}ms`, width: cardWidth }}
    >
      {photo && (
        <img
          src={photo}
          alt={member.name}
          className="absolute inset-0 h-full w-full object-cover object-[center_25%]"
          loading="lazy"
        />
      )}
      <div
        className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-5 pb-4 pt-14 text-white transition-opacity duration-300 group-hover:opacity-0 ${
          open ? "opacity-0" : ""
        }`}
      >
        <h3 className="font-bold leading-tight">{member.name}</h3>
        <p className="text-sm text-white/85">{member.role}</p>
      </div>
      <div
        className={`absolute inset-0 flex flex-col justify-center border-t border-white/70 bg-[linear-gradient(160deg,rgba(255,255,255,.62),rgba(214,228,255,.5))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,.6)] backdrop-blur-[18px] backdrop-saturate-150 transition-transform duration-500 ease-out motion-reduce:transition-none ${
          open ? "translate-y-0" : "translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0"
        }`}
      >
        <h3 className="text-xl font-extrabold text-slate-900">{member.name}</h3>
        <p className="mb-3 text-sm font-semibold text-blue-700">{member.role}</p>
        <p className="text-sm leading-relaxed text-slate-700">
          {member.bio || "Our team is focused on delivering reliable, user-friendly digital solutions."}
        </p>
        {(member.linkedin || member.email) && (
          <div className="mt-5 flex gap-2">
            {member.linkedin && (
              <a href={member.linkedin} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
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

export default function TeamGalleryGlass({ members = TeamData.Members }) {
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
