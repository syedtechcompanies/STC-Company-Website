import { TeamData } from "../constants/HomeData.js";
import TeamSection from "../components/sections/TeamSection.jsx";
import SEO from "../services/SEO.jsx";

export default function Member() {
  return (
    <>
      <SEO
        title="Our Team | Syed Tec Company"
        description="Meet the people behind Syed Tec Company."
        url="https://www.ssibannu.com/team"
        siteName="Syed Tec Company"
      />
      <TeamSection members={TeamData.Members} isPage />
    </>
  );
}
