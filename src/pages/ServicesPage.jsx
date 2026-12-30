import CTASection from "../components/sections/Cta.jsx";
import ServicesFolders from "../components/sections/ServicesFolders.jsx";
import ServicesGallery from "../components/sections/ServicesGallery.jsx";
import SEO from "../services/SEO";
import { useFirestoreDocument } from "../lib/firestore.js";

const ServicesPage = () => {
  const servicePage = useFirestoreDocument("servicePage/main") || {};
  return (
    <>
      {/* ✅ SEO Component - Complete SEO for Services Page */}
      <SEO
        title="Software & Digital Services | Syed Tech Companies"
        description="Syed Tech Companies provides web and mobile app development, custom software, UI/UX design, and digital product services."
        keywords="Syed Tech Companies services, software development, web development, mobile app development, custom software, UI UX design, digital products"
        url="https://www.syedtechcompanies.com/services"
        image="https://www.syedtechcompanies.com/stc-logo.png"
        imageWidth="1200"
        imageHeight="630"
        siteName="Syed Tech Companies"
        locale="en_US"
        author="Syed Tech Companies"
        city="Bannu"
        region="PK-KP"
        twitterCard="summary_large_image"
        isLocalBusiness={true}
        isBreadcrumb={true}
        breadcrumbItems={[
          { name: "Home", url: "https://www.syedtechcompanies.com/" },
          { name: "Services", url: "https://www.syedtechcompanies.com/services" },
        ]}
      />

      <div className="relative bg-white">
        <ServicesGallery />

        <ServicesFolders />

        {/* CTA Section */}
        <CTASection pageContent={{ title: servicePage.ctaTitle, subtitle: servicePage.ctaSubtitle }} />
      </div>
    </>
  );
};

export default ServicesPage;
