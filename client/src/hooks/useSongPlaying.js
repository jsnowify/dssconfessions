import { useCallback, useEffect, useRef, useState } from "react";

const SPOTIFY = "https://open.spotify.com";

// True from the moment a song starts until it ends, its player is removed or
// the reader closes the control. A pause keeps it. Works for the site's own
// audio and for Spotify's player, which reports its state to this page.
export function useSongPlaying() {
  const [active, setActive] = useState(false);
  const playing = useRef(false);
  const track = useRef("");

  useEffect(() => {
    const start = (id) => {
      // Spotify reports every second. Only a new start may reopen the control.
      if (playing.current && track.current === id) return;
      playing.current = true;
      track.current = id;
      setActive(true);
    };
    const stop = () => {
      playing.current = false;
      track.current = "";
      setActive(false);
    };
    const onPlay = () => start("audio");
    const onPause = () => { if (track.current === "audio") playing.current = false; };
    const onEnded = () => { if (track.current === "audio") stop(); };
    const onMessage = ({ origin, data }) => {
      if (origin !== SPOTIFY || data?.type !== "playback_update" || !data.payload) return;
      const { isPaused, position, duration, playingURI = "" } = data.payload;
      const id = playingURI.split(":").pop();
      if (!id) return;
      // A finished song is reported at its last second, still as "not paused".
      const ended = duration > 0 && position >= duration;
      if (!isPaused && !ended) return start(id);
      if (track.current !== id) return;
      if (ended) stop();
      else playing.current = false;
    };
    const onRemoved = ({ detail }) => {
      if (track.current && detail.includes(`/track/${track.current}`)) stop();
    };
    // Media events do not bubble, so listen on the way down.
    document.addEventListener("play", onPlay, true);
    document.addEventListener("pause", onPause, true);
    document.addEventListener("ended", onEnded, true);
    window.addEventListener("message", onMessage);
    window.addEventListener("song-player-removed", onRemoved);
    return () => {
      document.removeEventListener("play", onPlay, true);
      document.removeEventListener("pause", onPause, true);
      document.removeEventListener("ended", onEnded, true);
      window.removeEventListener("message", onMessage);
      window.removeEventListener("song-player-removed", onRemoved);
    };
  }, []);

  return [active, useCallback(() => setActive(false), [])];
}
