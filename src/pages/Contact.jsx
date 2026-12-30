
import React from "react";
import { useSearchParams } from "react-router-dom";
import {
  Phone,
  MessageCircle,
  MapPin,
} from "lucide-react";

import { useFirestoreDocument } from "../lib/firestore.js";
import ContactForm from "../components/UI/Form.jsx";
import SEO from "../services/SEO";

const ContactPage = () => {
  const [searchParams] = useSearchParams();
  const selectedService = searchParams.get("service") || "";
  const content = useFirestoreDocument("contact/main") || {};
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Syed Tech Companies",
    description:
      "Get in touch with Syed Tech Companies about software development and digital product services.",
    url: "https://www.syedtechcompanies.com/contact",
    mainEntity: {
      "@type": "Organization",
      name: "Syed Tech Companies",
      address: {
        "@type": "PostalAddress",
        streetAddress: content.address || undefined,
        addressCountry: "Pakistan",
      },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: content.phone || undefined,
        contactType: "Customer Support",
        availableLanguage: ["English", "Urdu"],
      },
    },
  };

  const contactCards = [
    {
      title: "Call our team",
      value: content.phone || "",
      icon: Phone,
      href: content.phone ? `tel:${content.phone.replace(/[^+\d]/g, "")}` : "",
    },
    {
      title: "WhatsApp",
      value: content.whatsapp || "",
      icon: MessageCircle,
      href: content.whatsapp ? `https://wa.me/${content.whatsapp.replace(/\D/g, "")}` : "",
    },
    {
      title: "Visit us",
      value: content.address || "",
      icon: MapPin,
      href: null,
    },
  ];

  return (
    <>
      <SEO
        title="Contact Syed Tech Companies | Start a Project"
        description={content.heroSubtitle || ""}
        keywords="contact Syed Tech Companies, STC software company, software development, web development, mobile apps, digital product design"
        url="https://www.syedtechcompanies.com/contact"
        image="https://www.syedtechcompanies.com/stc-logo.png"
        imageWidth="1200"
        imageHeight="630"
        siteName="Syed Tech Companies"
        locale="en_US"
        author="Syed Tech Companies"
        city="Bannu"
        region="PK-KP"
        twitterCard="summary_large_image"
        isLocalBusiness={false}
        isBreadcrumb={true}
        breadcrumbItems={[
          { name: "Home", url: "https://www.syedtechcompanies.com/" },
          { name: "Contact", url: "https://www.syedtechcompanies.com/contact" },
        ]}
      >
        <script type="application/ld+json">
          {JSON.stringify(contactSchema)}
        </script>
      </SEO>

      <main className="bg-white px-5 pb-16 pt-28 sm:px-8 md:pt-32 lg:px-10 lg:pb-24">

        <div className="mx-auto w-full max-w-6xl">

          {/* HEADER */}

          <header className="mb-9 max-w-5xl">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-500">
              {content.address || "Contact Syed Tech Companies"}
            </p>

            <h1 className="text-[30px] font-extrabold leading-[1.08] tracking-tight text-[#151d30] sm:text-[38px] md:whitespace-nowrap lg:text-[44px]">
              {content.heroTitle ? (selectedService ? `${content.heroTitle} (${selectedService})` : content.heroTitle) : ""}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-600 sm:text-base">
              {content.heroSubtitle || ""}
            </p>
          </header>

          {/* CONTACT INFO + FORM */}

          <section className="grid items-start gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-6">

            {/* LEFT CONTACT CARDS */}

            <div className="flex flex-col gap-3">

              {contactCards.filter((item) => item.value).map((item, index) => {
                const Icon = item.icon;

                const content = (
                  <>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef3ff] text-[#2864e8]">
                      <Icon size={21} strokeWidth={1.9} />
                    </span>

                    <span>
                      <span className="block text-sm font-bold text-[#151d30]">
                        {item.title}
                      </span>

                      <span className="mt-0.5 block text-[13px] text-gray-600">
                        {item.value}
                      </span>
                    </span>
                  </>
                );

                return item.href ? (
                  <a
                    key={index}
                    href={item.href}
                    target={item.href.startsWith("https") ? "_blank" : undefined}
                    rel={item.href.startsWith("https") ? "noopener noreferrer" : undefined}
                    className="flex min-h-[77px] items-center gap-3 rounded-2xl border border-[#eaecef] bg-white px-4 py-4 transition-all duration-300 hover:border-blue-200 hover:shadow-md sm:px-5"
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    key={index}
                    className="flex min-h-[77px] items-center gap-3 rounded-2xl border border-[#eaecef] bg-white px-4 py-4 sm:px-5"
                  >
                    {content}
                  </div>
                );
              })}

              {/* SOCIAL LINKS */}

              <div className="flex min-h-[74px] items-center justify-between rounded-2xl bg-[#101010] px-5 py-4 text-white">

                <span className="text-sm font-semibold">
                  Follow STC
                </span>

                <div className="flex gap-2">
                  {[
                    ["Facebook", content.facebook], ["Instagram", content.instagram], ["LinkedIn", content.linkedin],
                    ["Twitter", content.twitter], ["YouTube", content.youtube], ["GitHub", content.github],
                  ].filter(([, href]) => href).map(([label, href]) => {
                    return (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Follow Syed Tech Companies on ${label}`}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 transition-all duration-300 hover:bg-white hover:text-black"
                      >
                        <span className="text-xs font-bold">{label.slice(0, 1)}</span>
                      </a>
                    );
                  })}
                </div>

              </div>

            </div>

            {/* RIGHT CONTACT FORM */}

            <div className="rounded-3xl border border-[#e9e9e9] bg-white p-5 sm:p-8 lg:p-8">

              <h2 className="mb-5 text-2xl font-bold tracking-tight text-[#151d30]">
                {content.formTitle || ""}
              </h2>

              <ContactForm key={selectedService || "general"} serviceName={selectedService} successMessage={content.formSuccessMessage || undefined} />

            </div>

          </section>

          {/* MAP SECTION */}

          <section className="mt-10 md:mt-11">

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-500">
                  {content.address || ""}
                </p>

                <h2 className="text-2xl font-bold tracking-tight text-[#151d30] sm:text-3xl">
                  {content.address || ""}
                </h2>
              </div>

              <p className="text-sm text-gray-600">{content.address || ""}</p>

            </div>

            {/* GOOGLE MAP - ORIGINAL LOCATION */}

            <div className="h-[260px] overflow-hidden rounded-3xl bg-white sm:h-[320px] lg:h-[360px]">

              {content.mapEmbedUrl && <iframe
                title="Syed Tech Companies location map - Bannu, Pakistan"
                src={content.mapEmbedUrl}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />}

            </div>

          </section>

        </div>

      </main>
    </>
  );
};

export default ContactPage;
