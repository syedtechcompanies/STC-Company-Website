import { Link } from "react-router-dom";
import { BsArrowUpRight } from "react-icons/bs";
import { SecHeading } from "../UI/Secheading";
import { UseInViewWrapper } from "../UI/UseInViewWrapper";
import { useFirestoreCollection } from "../../lib/firestore.js";
import { useFirestoreDocument } from "../../lib/firestore.js";
import { usePublicImage } from "../common/PublicImagesProvider.jsx";




// For the marquee, we only need the logo URLs
// const logos = ClientLogos.map(client => client.logo);

const logos = [
  {
    id: "technology-react",
    name: "React",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
  },
  {
    id: "technology-html",
    name: "HTML",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
  },
  {
    id: "technology-css",
    name: "CSS",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
  },
  {
    id: "technology-javascript",
    name: "JavaScript",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
  },
  {
    id: "technology-nodejs",
    name: "Node.js",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
  },

  {
    id: "technology-mongodb",
    name: "MongoDB",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
  },
  // ✅ Newly Added
  {
    id: "technology-redux",
    name: "Redux",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redux/redux-original.svg",
  },
  {
    id: "technology-git",
    name: "Git",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
  },

  {
    id: "technology-cloudinary",
    name: "Cloudinary",
    logo: "https://res.cloudinary.com/cloudinary-marketing/image/upload/v1599098500/creative_source/Logo/PNG/cloudinary_logo_blue_0720_2x.png",
  },
  {
    id: "technology-tailwind",
    name: "Tailwind CSS",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg",
  },
  {
    id: "technology-typescript",
    name: "TypeScript",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
  },
  {
    id: "technology-postman",
    name: "Postman",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postman/postman-original.svg",
  },
  {
    id: "technology-vscode",
    name: "VS Code",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg",
  },

  // 🗄️ Database & Backend
  {
    id: "technology-mongoose",
    name: "Mongoose",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongoose/mongoose-original.svg",
  },
  {
    id: "technology-mysql",
    name: "MySQL",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg",
  },
  {
    id: "technology-firebase",
    name: "Firebase",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg",
  },

  // ⚙️ Dev Tools & Build
  {
    id: "technology-vite",
    name: "Vite",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg",
  },
  {
    id: "technology-npm",
    name: "npm",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/npm/npm-original-wordmark.svg",
  },
  {
    id: "technology-webpack",
    name: "Webpack",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/webpack/webpack-original.svg",
  },

  // ☁️ Cloud & Deployment
  {
    id: "technology-docker",
    name: "Docker",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg",
  },
  {
    id: "technology-aws",
    name: "AWS",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg",
  },


  // 🔌 Real-time & Auth
  {
    id: "technology-socketio-devicon",
    name: "Socket.io",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/socketio/socketio-original.svg",
  },
  {
    id: "technology-jwt",
    name: "JWT",
    logo: "https://cdn.worldvectorlogo.com/logos/jwt-3.svg",
  },

  // ⚪ Light versions using Simple Icons CDN
  {
    id: "technology-github",
    name: "GitHub",
    logo: "https://cdn.simpleicons.org/github/ffffff",
  },
  {
    id: "technology-vercel",
    name: "Vercel",
    logo: "https://cdn.simpleicons.org/vercel/ffffff",
  },
  {
    id: "technology-express",
    name: "Express",
    logo: "https://cdn.simpleicons.org/express/ffffff",
  },
  {
    id: "technology-socketio-simpleicons",
    name: "Socket.io",
    logo: "https://cdn.simpleicons.org/socketdotio/ffffff",
  },
];

const repeatedLogos = [...logos, ...logos, ...logos];

function TechnologyLogo({ item, index }) {
  const logo = usePublicImage(item.id, item.logo);
  return (
    <div
      key={`${item.id}-${index}`}
      className="flex shrink-0 items-center justify-center px-2 opacity-75 transition duration-300 hover:scale-110 hover:opacity-100"
    >
      <img
        src={logo}
        alt={`${item.name} logo`}
        title={item.name}
        className="size-14 object-contain sm:size-16"
        loading="lazy"
        decoding="async"
        onError={(event) => {
          if (event.currentTarget.dataset.fallbackApplied) {
            event.currentTarget.style.visibility = "hidden";
            return;
          }
          event.currentTarget.dataset.fallbackApplied = "true";
          event.currentTarget.src = item.logo;
        }}
      />
    </div>
  );
}


// ─── Projects Data (heading/description text only — NOT the cards) ────────



const OFFSET_CLASS = {
  up: "lg:-translate-y-10", // card 2 row 1 — shifts 40px up on desktop
  down: "lg:translate-y-10",  // card 2 row 3 — shifts 40px down on desktop
}


// ─── Image URL resolver ────────────────────────────────────────────────
// Handles: plain string URL, Cloudinary-style object ({secure_url} or {url}),
// or an array of images (uses the first one). Returns null if nothing usable.
function getImageUrl(img) {
  if (!img) return null;
  if (typeof img === "string") return img.trim() || null;
  if (Array.isArray(img)) return getImageUrl(img[0]);
  if (typeof img === "object") return img.secure_url || img.url || null;
  return null;
}




// ─── ProjectCard ──────────────────────────────────────────────────────────────
// Single project card with a hover action.
const ProjectCard = ({ project }) => {
  // Real thumbnail coming from backend (Cloudinary URL, object, or array)
  const thumbnailImage = getImageUrl(project.thumbnail) || getImageUrl(project.thumbnailImage);

  return (

    <div className={`transition-transform duration-300 ${project.offset ? OFFSET_CLASS[project.offset] : ""}`}>
      <Link
        to={`/projectDetails/${project._id || project.id}`}
        aria-label={`View project: ${project.title || project.name}`}
        className="group relative block aspect-[4/3] overflow-hidden rounded-[18px] bg-[#202020] shadow-lg ring-1 ring-black/5 transition-transform duration-500 ease-out hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none sm:aspect-[16/10]"
      >
        {/* ── Project image ── */}
        <img
          src={thumbnailImage}
          alt={project.title || project.name}
          decoding="async"
          className="
            h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none
          "
          loading="lazy"
        />


        {/* ── "View CaseStudy" button ──
            Slides up + fades in on hover.
        */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-75 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <div className="absolute inset-x-5 bottom-5 flex translate-y-0 items-end justify-between gap-4 text-left opacity-100 transition-[transform,opacity] duration-500 ease-out md:translate-y-4 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-visible:translate-y-0 md:group-focus-visible:opacity-100 sm:inset-x-6 sm:bottom-6">
            <div className="min-w-0">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">Explore Case Studies</p>
              <h3 className="truncate text-lg font-semibold text-white sm:text-xl">{project.title || project.name}</h3>
            </div>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-gray-950 transition-transform duration-300 group-hover:rotate-45 group-focus-visible:rotate-45">
              <BsArrowUpRight size={20} aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
};


// ─── ProjectsSection ─────────────────────────────────────────────────────────
const ProjectsSection = () => {
  const projects = useFirestoreCollection("projects").filter((project) => project.status !== "Draft");
  const home = useFirestoreDocument("homeSections/main") || {};
  const content = home.projects_snippet || {};


  return (
    <section className="-mx-2 bg-[#101010] py-16 text-white sm:-mx-3 sm:py-20 lg:-mx-4 lg:py-28">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">


        <div className="mx-auto w-full min-w-0 grid justify-center items-center">
          {content.topHead && <h3 className="my-6 text-center text-xl font-semibold text-white sm:text-2xl">{content.topHead}</h3>}

          <div className="relative mb-10 overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#101010] to-transparent sm:w-28" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#101010] to-transparent sm:w-28" />
            <div
              className="stc-tech-track flex w-max items-center gap-5"
              style={{ animationPlayState: "running" }}
            >
              {repeatedLogos.map((item, index) => (
                <TechnologyLogo key={`${item.id}-${index}`} item={item} index={index} />
              ))}
            </div>
          </div>
        </div>


        <div className="mb-10 mt-12 flex flex-col items-center gap-4 text-center sm:mt-16 lg:mt-20">
          {/* SectionBtn — light variant (light bg section) */}
          <UseInViewWrapper delay={100}>
            {content.ctaLabel && <Link to={content.ctaLink || "/projects"} className="inline-flex items-center gap-2 text-sm font-medium text-white">
              <span className="grid size-7 place-items-center rounded-full bg-white text-[#101010]"><BsArrowUpRight size={15} /></span>
              {content.ctaLabel}
            </Link>}
          </UseInViewWrapper>

          {/* ── Section heading ── */}
          <UseInViewWrapper delay={200}>
            <div className="mb-4 [&_*]:!text-white">
              <SecHeading
                title={content.title || ""}
              text="text-white"
              />
            </div>


            {/* Subtitle — right side on desktop */}
            <p className="text-[#A3A3A3] md:max-w-xl font-medium text-base sm:text-xl leading-relaxed">
              {content.subtitle || ""}
            </p>
          </UseInViewWrapper>
        </div>

        {/*
          ── Projects grid ───────────────────────────────────────────────────
          1 col mobile → 2 col tablet → 3 col desktop
          gap-5
        */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.slice(0, 6).map((project, idx) => (
            <ProjectCard
              key={project._id || project.id || idx}
              project={project}
            />
          ))}
        </div>


      </div>
    </section>
  );
};

export default ProjectsSection;
