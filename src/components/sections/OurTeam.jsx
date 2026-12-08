import { TeamData } from "../../constants/HomeData.js";
import TeamSection from "./TeamSection.jsx";

export default function OurTeam() {
  return <TeamSection members={TeamData.Members} />;
}