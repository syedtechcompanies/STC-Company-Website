// components/SEO.jsx
import React, { useLayoutEffect } from 'react';
import { Helmet } from "react-helmet-async";
import { usePublicImage } from "../components/common/PublicImagesProvider.jsx";

const DEFAULT_SITE_LOGO = "https://www.syedtechcompanies.com/stc-logo.png";

const SEO = ({
    // Required props
    title,
    description,
    keywords,
    
    // Optional props with defaults
    url = "https://www.syedtechcompanies.com/",
    image = "https://www.syedtechcompanies.com/stc-logo.png",
    imageWidth = "1200",
    imageHeight = "630",
    type = "website",
    siteName = "Syed Tech Companies",
    locale = "en_US",
    
    // Schema props
    isLocalBusiness = true,
    isBreadcrumb = false,
    breadcrumbItems = [],
    
    // Additional meta
    author = "Syed Tech Companies",
    robots = "index, follow, max-snippet:-1, max-video-preview:-1, max-image-preview:large",
    
    // Location
    city = "Bannu",
    region = "PK-KP",
    country = "PK",
    
    // Social
    twitterCard = "summary_large_image",
    facebookAppId = "", // Optional
    
    // Children for custom schema
    children
}) => {
    const publicLogo = usePublicImage("site-logo", image);
    const imageUrl = image === DEFAULT_SITE_LOGO ? publicLogo : image;
    
    // index.html ke default tags hatao, warna page ke apne tags override ho jate hain
    useLayoutEffect(() => {
        document.querySelectorAll('[data-default-seo]').forEach((el) => el.remove());
    }, []);

    // ===== HELPER FUNCTIONS =====
    const generateKeywords = () => {
        const baseKeywords = [
            "Syed Tech Companies",
            "STC software company",
            "software development",
            "web development",
            "mobile app development",
            "UI UX design",
            "digital solutions"
        ];
        
        if (keywords) {
            const customKeywords = Array.isArray(keywords) ? keywords : keywords.split(',').map(k => k.trim());
            return [...new Set([...baseKeywords, ...customKeywords])].join(', ');
        }
        
        return baseKeywords.join(', ');
    };

    // ===== SCHEMA BUILDERS =====
    const getLocalBusinessSchema = () => ({
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "Syed Tech Companies",
        "alternateName": "STC",
        "url": "https://www.syedtechcompanies.com/",
        "logo": imageUrl,
        "description": description || "Syed Tech Companies builds custom software and digital experiences for businesses.",
        "address": {
            "@type": "PostalAddress",
            "addressLocality": city,
            "addressRegion": region,
            "addressCountry": country
        },
        "contactPoint": {
            "@type": "ContactPoint",
            "contactType": "Customer Support",
            "availableLanguage": ["English", "Urdu"]
        }
    });

    const getBreadcrumbSchema = () => ({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": breadcrumbItems.map((item, index) => ({
            "@type": "ListItem",
            "position": index + 1,
            "name": item.name,
            "item": item.url
        }))
    });

    // ===== BUILD SCHEMA LIST =====
    const schemas = [];
    
    if (isLocalBusiness) {
        schemas.push(getLocalBusinessSchema());
    }
    
    if (isBreadcrumb && breadcrumbItems.length > 0) {
        schemas.push(getBreadcrumbSchema());
    }

    // ===== RENDER =====
    return (
        <Helmet>
            {/* === Primary Meta Tags === */}
            <title>{title}</title>
            <meta name="description" content={description} />
            <meta name="keywords" content={generateKeywords()} />
            
            {/* === Canonical URL === */}
            <link rel="canonical" href={url} />
            
            {/* === Language and Region === */}
            <html lang="en" />
            <meta name="geo.region" content={region} />
            <meta name="geo.placename" content={city} />
            <meta name="geo.position" content="32.9851;70.6048" />
            <meta name="ICBM" content="32.9851, 70.6048" />
            
            {/* === Mobile Optimization === */}
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <meta name="theme-color" content="#2563eb" />
            
            {/* === Open Graph / Facebook === */}
            <meta property="og:url" content={url} />
            <meta property="og:type" content={type} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={imageUrl} />
            <meta property="og:image:width" content={imageWidth} />
            <meta property="og:image:height" content={imageHeight} />
            <meta property="og:image:alt" content={`${siteName} - ${title}`} />
            <meta property="og:site_name" content={siteName} />
            <meta property="og:locale" content={locale} />
            {facebookAppId && <meta property="fb:app_id" content={facebookAppId} />}
            
            {/* === Twitter Card === */}
            <meta name="twitter:card" content={twitterCard} />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={imageUrl} />
            <meta name="twitter:image:alt" content={`${siteName} - ${title}`} />
            
            {/* === Robots === */}
            <meta name="robots" content={robots} />
            <meta name="googlebot" content={robots} />
            
            {/* === Author & Publisher === */}
            <meta name="author" content={author} />
            <meta name="publisher" content={siteName} />
            <meta name="revisit-after" content="7 days" />
            <meta name="distribution" content="global" />
            
            {/* === Dublin Core === */}
            <meta name="DC.title" content={title} />
            <meta name="DC.description" content={description} />
            <meta name="DC.language" content={locale} />
            
            {/* === JSON-LD Structured Data === */}
            {schemas.map((schema, index) => (
                <script key={index} type="application/ld+json">
                    {JSON.stringify(schema)}
                </script>
            ))}
            
            {/* === Custom Schema === */}
            {children}
        </Helmet>
    );
};

export default SEO;
