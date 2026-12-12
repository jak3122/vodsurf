import Links from "@/app/[streamer]/components/content/Links";
import Player from "@/app/[streamer]/components/content/Player";
import useStreamer from "@/hooks/useStreamer";
import useSettings, { playerModes } from "@/store/useSettings";
import useVideoStore from "@/store/useVideoStore";
import { useEffect, useState } from "react";

export default function Content({ children }) {
  const streamer = useStreamer();
  const mode = useSettings((state) => state.settings.mode);
  const videos = useVideoStore((state) => state.videos);
  const videosStreamer = useVideoStore((state) => state.videosStreamer);
  const clearVideos = useVideoStore((state) => state.clearVideos);
  const [playerMode, setPlayerMode] = useState(null);

  useEffect(() => {
    setPlayerMode(mode);
  }, [mode]);

  // Videos are fetched per streamer, but the store outlives client-side
  // navigation. Drop them when leaving a streamer so another streamer's page
  // never renders the previous streamer's links or player.
  useEffect(() => {
    return () => clearVideos();
  }, [streamer.route, clearVideos]);

  const hasVideos = videos?.length > 0 && videosStreamer === streamer.route;

  if (!playerMode || !hasVideos)
    return <div style={{ flex: "1" }}>{children}</div>;

  if (playerMode === playerModes.LINKS) return <Links />;
  if ([playerModes.VIDEO, playerModes.ENDLESS].includes(playerMode))
    return <Player />;
  return <div>{children}</div>;
}
