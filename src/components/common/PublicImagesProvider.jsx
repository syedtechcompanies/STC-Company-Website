import { createContext, useContext, useEffect, useMemo } from "react";
import { PUBLIC_IMAGE_SLOT_BY_ID } from "../../constants/publicImageSlots.js";
import { useFirestoreCollection } from "../../lib/firestore.js";

const PublicImagesContext = createContext({});

export function PublicImagesProvider({ children }) {
  const rows = useFirestoreCollection("publicImages");
  const images = useMemo(() => Object.fromEntries(rows.map((row) => [row.id, row.url])), [rows]);
  useEffect(() => {
    const icon = document.querySelector('link[rel~="icon"]');
    const logo = images["site-logo"] || PUBLIC_IMAGE_SLOT_BY_ID["site-logo"]?.path;
    if (icon && logo) {
      icon.removeAttribute("type");
      icon.href = logo;
    }
  }, [images]);
  return <PublicImagesContext.Provider value={images}>{children}</PublicImagesContext.Provider>;
}

export function usePublicImage(id, fallback) {
  const images = useContext(PublicImagesContext);
  return images[id] || fallback || PUBLIC_IMAGE_SLOT_BY_ID[id]?.path || "";
}

