import { TeamData } from "../constants/HomeData.js";
import TeamSection from "../components/sections/TeamSection.jsx";
import SEO from "../services/SEO.jsx";
import { useFirestoreCollection } from "../lib/firestore.js";

export default function Member() {
  const rows = useFirestoreCollection("team", TeamData.Members);
  const members = rows.map((member) => ({ ...member, description: member.description || member.bio || "" }));
  return (
    <>
      <SEO
        title="Our Team | Syed Tec Company"
        description="Meet the people behind Syed Tec Company."
        url="https://www.ssibannu.com/team"
        siteName="Syed Tec Company"
      />
      <TeamSection members={members} isPage />
    </>
  );
}
