import { TeamData } from "../../constants/HomeData.js";
import TeamSection from "./TeamSection.jsx";
import { useFirestoreCollection } from "../../lib/firestore.js";

export default function OurTeam() {
  const rows = useFirestoreCollection("team", TeamData.Members);
  const members = rows.map((member) => ({ ...member, description: member.description || member.bio || "" }));
  return <TeamSection members={members} />;
}
