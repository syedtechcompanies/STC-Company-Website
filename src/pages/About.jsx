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
import { useFirestoreDocument } from "../lib/firestore.js";
import AnimatedNumber from "../components/UI/AnimatedNumber.jsx";

const defaultAboutStats = [
  { value: "85%", caption: "build Real", label: "Projects" },
  { value: "90%", caption: "Clients", label: "Satisfaction" },
  { value: "95%", caption: "Practical Training", label: "Approach" },
];

const About = () => {
  const aboutContent = useFirestoreDocument("aboutSections/main") || {};
  const homeContent = useFirestoreDocument("homeSections/main") || {};
  const missionVision = aboutContent.mission_vision || {};
  return (
    <>
      {/* ✅ SEO Component - Complete SEO for About Page */}
      <SEO
        // Primary Meta Tags
        title={aboutContent.seo?.metaTitle || "About Syed Tech Company (STC)"}
        description={aboutContent.seo?.metaDescription || "Meet the team and learn how Syed Tech Company helps businesses build useful digital products and software."}
        keywords="about Syed Tech Company, STC, software company, digital products, web development, software solutions"
        // URL & Images
        url="https://www.ssibannu.com/about"
        image={aboutContent.seo?.ogImage || "https://www.ssibannu.com/stc-logo.svg"}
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
        {aboutContent.hero?.active !== false && <AboutusComponent />}
        {aboutContent.stats?.active !== false && <section aria-label="Company achievements" className="mt-8 bg-white px-2 py-8 sm:px-3 md:mt-10 lg:mt-16 lg:px-5">
          <div className="overflow-hidden rounded-[22px] border border-[#d1d1d1] bg-white">
            <div className="flex items-stretch">
            {(aboutContent.stats?.items || defaultAboutStats).map((stat, index) => {
              const value = String(stat.value ?? "");
              const numericValue = /^(\d+)(.*)$/.exec(value);

              return (
                <div key={stat.label} className="relative flex min-w-0 flex-1 flex-col items-center justify-center px-1.5 py-4 text-center sm:px-4 sm:py-6 md:py-8">
                  {index > 0 && (
                    <div aria-hidden="true" className="absolute left-0 top-1/2 h-12 w-px -translate-y-1/2 bg-[#e5e5e5] sm:h-16 md:h-20" />
                  )}
                  <h2 aria-label={value} className="inline-flex w-max max-w-full items-center justify-center text-2xl font-medium leading-none text-[#1a1a1a] sm:text-5xl lg:text-[64px]">
                    {numericValue ? (
                      <>
                        <AnimatedNumber number={Number(numericValue[1])} />
                        {numericValue[2]}
                      </>
                    ) : value}
                  </h2>
                  <p className="mt-2 text-[10px] leading-tight text-gray-500 sm:text-sm">{stat.caption}</p>
                  <p className="mt-1 text-[11px] font-medium leading-tight text-black sm:text-base">{stat.label}</p>
                </div>
              );
            })}
            </div>
          </div>
        </section>}
        {aboutContent.story?.active !== false && <StoryComponent />}
        {aboutContent.mission_vision?.active !== false && (missionVision.missionBody || missionVision.visionBody) && (
          <section className="mx-auto grid max-w-6xl gap-5 px-4 py-12 md:grid-cols-2">
            {[[missionVision.missionTitle || "Our Mission", missionVision.missionBody], [missionVision.visionTitle || "Our Vision", missionVision.visionBody]].filter(([, body]) => body).map(([title, body]) => (
              <article key={title} className="rounded-2xl border border-border-light bg-white p-6 sm:p-8">
                <h2 className="text-xl font-semibold text-text-dark">{title}</h2>
                <p className="mt-3 leading-relaxed text-text-label">{body}</p>
              </article>
            ))}
          </section>
        )}
        {aboutContent.values?.active !== false && <ValuesComponent />}
        {aboutContent.team?.active !== false && <OurTeam />}
        {aboutContent.testimonials?.active !== false && homeContent.testimonials?.active !== false && <Testimonial />}
      </div>
    </>
  );
};

export default About;
