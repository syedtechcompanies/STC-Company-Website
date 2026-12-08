import { FaPaperPlane } from "react-icons/fa";

export default function AnimatedPaperPlane({ Icon = FaPaperPlane }) {
  const isCustomIcon = Icon !== FaPaperPlane;
  const iconSize = isCustomIcon ? 14 : 16;

  return (
    <span
      className="site-cta-icon relative overflow-hidden"
      style={isCustomIcon ? { width: "36px", height: "36px" } : undefined}
      aria-hidden="true"
    >
      <Icon
        size={iconSize}
        className="absolute transition-all duration-500 group-hover:translate-x-5 group-hover:-translate-y-5 group-hover:opacity-0"
      />
      <Icon
        size={iconSize}
        className="absolute -translate-x-4 translate-y-4 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
      />
    </span>
  );
}
