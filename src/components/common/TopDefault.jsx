import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Resets the scroll position on every route change.
// "instant" is used on purpose: html has `scroll-behavior: smooth`, so a plain
// scrollTo would slowly glide up from the previous page while the new one renders.
export const TopDefault = () => {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (hash) {
            const target = document.getElementById(decodeURIComponent(hash.slice(1)));
            if (target) {
                target.scrollIntoView();
                return;
            }
        }
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [pathname, hash]);

    return null;
};

export default TopDefault;
