import { Link } from "react-router-dom";
import { BsArrowUpRight } from "react-icons/bs";
import { ArrowBtn } from "../UI/ArrowBtn";
import AnimatedPaperPlane from "../UI/AnimatedPaperPlane";
import { SecHeading } from "../UI/Secheading";
import { UseInViewWrapper } from "../UI/UseInViewWrapper";
import Marquee from "../UI/Marquee";
import { ProjectsFullData } from "../../constants/demoData.js";




// For the marquee, we only need the logo URLs
// const logos = ClientLogos.map(client => client.logo);

const logos = [
  {
    name: "React",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
  },
  {
    name: "HTML",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
  },
  {
    name: "CSS",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
  },
  {
    name: "JavaScript",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
  },
  {
    name: "Node.js",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
  },

  {
    name: "MongoDB",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
  },
  // ✅ Newly Added
  {
    name: "Redux",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redux/redux-original.svg",
  },
  {
    name: "Git",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
  },

  {
    name: "Cloudinary",
    logo: "https://res.cloudinary.com/cloudinary-marketing/image/upload/v1599098500/creative_source/Logo/PNG/cloudinary_logo_blue_0720_2x.png",
  },
  {
    name: "Tailwind CSS",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg",
  },
  {
    name: "TypeScript",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
  },
  {
    name: "Postman",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postman/postman-original.svg",
  },
  {
    name: "VS Code",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg",
  },

  // 🗄️ Database & Backend
  {
    name: "Mongoose",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongoose/mongoose-original.svg",
  },
  {
    name: "MySQL",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg",
  },
  {
    name: "Firebase",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg",
  },

  // ⚙️ Dev Tools & Build
  {
    name: "Vite",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg",
  },
  {
    name: "npm",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/npm/npm-original-wordmark.svg",
  },
  {
    name: "Webpack",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/webpack/webpack-original.svg",
  },

  // ☁️ Cloud & Deployment
  {
    name: "Docker",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg",
  },
  {
    name: "AWS",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg",
  },


  // 🔌 Real-time & Auth
  {
    name: "Socket.io",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/socketio/socketio-original.svg",
  },
  {
    name: "JWT",
    logo: "https://cdn.worldvectorlogo.com/logos/jwt-3.svg",
  },

  // ⚪ Light versions using Simple Icons CDN
  {
    name: "GitHub",
    logo: "https://cdn.simpleicons.org/github/181717",
  },
  {
    name: "Vercel",
    logo: "https://cdn.simpleicons.org/vercel/000000",
  },
  {
    name: "Express",
    logo: "https://cdn.simpleicons.org/express/000000",
  },
  {
    name: "Socket.io",
    logo: "https://cdn.simpleicons.org/socketdotio/010101",
  },
];

// ✅ convert to simple array (IMPORTANT)
const logoUrls = logos.map(item => item.logo);


// ─── Projects Data (heading/description text only — NOT the cards) ────────
import { ProjectsData } from "../../constants/HomeData";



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
        className="block relative overflow-hidden rounded-lg group aspect-4/3"
      >
        {/* ── Project image ── */}
        <img
          src={thumbnailImage}
          alt={project.title || project.name}
          decoding="async"
          className="
            w-full h-full object-cover
            group-hover:rounded-3xl
            transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
          "
          loading="lazy"
        />


        {/* ── "View CaseStudy" button ──
            Slides up + fades in on hover.
        */}
        <div
          className="
            absolute inset-0 flex items-center justify-center
            opacity-0 group-hover:opacity-100
            translate-y-2 group-hover:translate-y-0
            transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]
          "
        >
          <span className="site-cta group text-sm font-semibold">
            <span>Explore Case Studies</span>
            <AnimatedPaperPlane Icon={BsArrowUpRight} />
          </span>

        </div>
      </Link>
    </div>
  );
};


// ─── ProjectsSection ─────────────────────────────────────────────────────────
const ProjectsSection = () => {
  const projects = ProjectsFullData;


  return (
    <section className="py-12 lg:py-16">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">


        <div className="mx-auto w-full min-w-0 grid justify-center items-center">
          <h3 className="text-text-dark font-semibold text-center text-xl sm:text-2xl my-6">{ProjectsData.topHead}</h3>

          <div className="mb-10 overflow-hidden bg-blend-overlay">
            <div className="flex items-center justify-center mt-auto overflow-hidden relative">
              <div className=" overflow-x-hidden opacity-70 hover:opacity-100 transition duration-300">

                <Marquee
                  items={logoUrls.map((url) => ({
                    icon: (
                      <img
                        src={url}
                        alt=""
                        className="size-14 object-contain"
                        loading="lazy"
                        decoding="async"
                        onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
                      />
                    ),
                    label: "",
                  }))}
                  speed={30}
                />



              </div>
            </div>

          </div>
        </div>


        <div className="flex flex-col items-center gap-4 text-center mb-10">
          {/* SectionBtn — light variant (light bg section) */}
          <UseInViewWrapper delay={100}>
            <ArrowBtn label="Our Projects" to="/projects" />
          </UseInViewWrapper>

          {/* ── Section heading ── */}
          <UseInViewWrapper delay={200}>
            <div className="mb-4">
              <SecHeading
                title={ProjectsData.heading}
                text="text-text-dark"
              />
            </div>


            {/* Subtitle — right side on desktop */}
            <p className="text-text-label md:max-w-xl font-medium text-base sm:text-xl leading-relaxed">
              {ProjectsData.description}
            </p>
          </UseInViewWrapper>
        </div>

        {/*
          ── Projects grid ───────────────────────────────────────────────────
          1 col mobile → 2 col tablet → 3 col desktop
          gap-5
        */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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