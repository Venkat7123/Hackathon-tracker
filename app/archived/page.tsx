import { getAllHackathons, getChangelog, isUsingMockData } from "@/lib/data";
import { Tracker } from "@/components/Tracker";
import { latestCheck } from "@/components/format";

export default function Archived() {
  const hackathons = getAllHackathons();
  return (
    <Tracker hackathons={hackathons} changelog={getChangelog()} isMock={isUsingMockData()} dataDate={latestCheck(hackathons)} page="archived" />
  );
}

export const metadata = { title: "Archive | Hackathon Tracker" };
