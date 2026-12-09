// const About = () => {
//     return (
//         <>

//             <Helmet>
//                 <meta
//                     name="description"
//                     content="Learn about SSI Bannu, a leading software house and IT academy in Bannu providing web development, software solutions and IT training."
//                 />

//                 <meta
//                     name="keywords"
//                     content="about SSI Bannu, software house Bannu, IT academy Bannu, web development company Bannu"
//                 />

//                 <link rel="canonical" href="https://www.ssibannu.com/about" />

//                 <meta property="og:title" content="About SSI Bannu" />
//                 <meta
//                     property="og:description"
//                     content="Discover SSI Bannu - a trusted IT academy and software house in Bannu."
//                 />
//                 <meta property="og:type" content="website" />
//                 <meta property="og:url" content="https://www.ssibannu.com/about" />

//                 <meta
//                     property="og:image"
//                     content="https://res.cloudinary.com/dzo12ba3f/image/upload/v1777612042/ssiLogo_xzv8qq.png"
//                 />
//             </Helmet>

//             <main className='pt-4'>
//                 <AboutusComponent />
//                 <StoryComponent />
//                 <OurTeam />
//                 <Testimonial />
//             </main>

//         </>
//     )
// }

// export default About

import React from "react";
import ValuesComponent from "../components/sections/AboutSection/ValuesComponent.jsx";
import AboutusComponent from "../components/sections/AboutSection/AboutusComponent.jsx";
import StoryComponent from "../components/sections/AboutSection/StoryComponent.jsx";
import OurTeam from "../components/sections/OurTeam";
import Testimonial from "../components/sections/AboutSection/Testimonial.jsx";
import SEO from "../services/SEO";
import { AboutData, TeamData } from "../constants/HomeData.js";
import { demoServices } from "../constants/demoData.js";

const aboutStats = [
  { value: AboutData.stats.projectsCompleted, caption: "Real projects", label: "Delivered" },
  { value: String(TeamData.Members.length), caption: "People", label: "On our team" },
  { value: String(demoServices.length), caption: "Service areas", label: "Designed around your needs" },
];

const About = () => {
  return (
    <>
      {/* ✅ SEO Component - Complete SEO for About Page */}
      <SEO
        // Primary Meta Tags
        title="About Syed Tech Company (STC)"
        description="Meet the team and learn how Syed Tech Company helps businesses build useful digital products and software."
        keywords="about Syed Tech Company, STC, software company, digital products, web development, software solutions"
        // URL & Images
        url="https://www.ssibannu.com/about"
        image="https://www.ssibannu.com/stc-logo.svg"
        imageWidth="1200"
        imageHeight="630"
        // Site Info
        siteName="Syed Tech Company"
        locale="en_US"
        author="Syed Tech Company"
        // Location - Bannu Specific
        city="Bannu"
        region="PK-KP"
        // Social Media
        twitterCard="summary_large_image"
        // Schema Options
        isLocalBusiness={true}
        isBreadcrumb={true}
        breadcrumbItems={[
          { name: "Home", url: "https://www.ssibannu.com/" },
          { name: "About", url: "https://www.ssibannu.com/about" },
        ]}
      />

      <div className="pt-2">
        <AboutusComponent />
        <section aria-label="Syed Tec Company at a glance" className="bg-white px-4 py-8 sm:px-6 sm:py-12">
          <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-200 rounded-2xl border border-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {aboutStats.map((stat) => (
              <div key={stat.label} className="flex min-h-32 flex-col items-center justify-center px-4 py-6 text-center sm:min-h-40 sm:py-7">
                <p className="text-4xl font-semibold leading-none tracking-tight text-slate-900 sm:text-5xl">{stat.value}</p>
                <p className="mt-3 text-sm text-slate-500">{stat.caption}</p>
                <p className="mt-1 text-sm font-medium text-slate-800">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>
        <StoryComponent />
        <OurTeam />
        <Testimonial />
      </div>
    </>
  );
};

export default About;
