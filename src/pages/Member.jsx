import TeamSection from "../components/sections/TeamSection.jsx";
import SEO from "../services/SEO.jsx";
import { useFirestoreCollection } from "../lib/firestore.js";

export default function Member() {
  const rows = useFirestoreCollection("team");
  const members = rows.map((member) => ({ ...member, description: member.description || member.bio || "" }));
  return (
    <>
      <SEO
        title="Our Team | Syed Tech Company"
        description="Meet the people behind Syed Tech Company."
        url="https://www.syedtechcompanies.com/team"
        siteName="Syed Tech Company"
      />
      <TeamSection members={members} isPage />
    </>
  );
}
