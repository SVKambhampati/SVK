"use client";

// The "lately" row under About (On repeat, Playing, Up next) and the opt-in
// "Listen with Shreyas" player. Nothing from Spotify loads until a visitor presses
// Listen; then Spotify's own embedded player plays the On repeat songs in order
// from a small dock, which stays on screen while they scroll.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { RiCloseLine, RiPlayFill, RiSkipForwardFill } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { onRepeat, playing, upNext } from "@/lib/data";
import { useAboutTick } from "./aboutClock";

type Update = { data: { isPaused: boolean; position: number; duration: number } };
type Controller = {
  loadUri: (uri: string) => void;
  play: () => void;
  destroy: () => void;
  addListener: (event: "ready" | "playback_update", cb: (e: Update) => void) => void;
};
type IFrameAPI = {
  createController: (el: HTMLElement, opts: { uri: string; width: string; height: number }, cb: (c: Controller) => void) => void;
};
declare global {
  interface Window { onSpotifyIframeApiReady?: (api: IFrameAPI) => void }
}

let api: Promise<IFrameAPI> | undefined;
const loadApi = () =>
  (api ??= new Promise<IFrameAPI>((resolve) => {
    window.onSpotifyIframeApiReady = resolve;
    const s = document.createElement("script");
    s.src = "https://open.spotify.com/embed/iframe-api/v1";
    s.async = true;
    document.body.append(s);
  }));

/** "on" for the item showing, "was" for the one it replaced (so it can leave gracefully). */
const stateOf = (i: number, at: number, n: number) => (i === at ? "on" : i === (at + n - 1) % n ? "was" : undefined);

/** Stacks every item in one place and crossfades to the one for `tick`. Lists shorter than
 *  three are repeated, so the incoming line always rises from below rather than coming back
 *  down from where the old one left. */
function Cycle({ items, tick }: { items: ReactNode[]; tick: number }) {
  const list = items.length > 0 && items.length < 3 ? [...items, ...items, ...items].slice(0, items.length * Math.ceil(3 / items.length)) : items;
  const at = tick % list.length;
  return (
    <span className="cycle">
      {list.map((item, i) => (
        <span key={i} className={stateOf(i, at, list.length)} aria-hidden={i !== at}>{item}</span>
      ))}
    </span>
  );
}

const uri = (i: number) => `spotify:track:${onRepeat[i].id}`;

export function Lately() {
  const tick = useAboutTick();
  const [listening, setListening] = useState(false);
  const [played, setPlayed] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  const ctrl = useRef<Controller | null>(null);
  const track = useRef(0);
  // While listening, show the song that's playing; otherwise follow About's shared clock.
  const song = listening ? played : tick % onRepeat.length;

  const go = useCallback((i: number) => {
    track.current = (i + onRepeat.length) % onRepeat.length;
    setPlayed(track.current);
    ctrl.current?.loadUri(uri(track.current));
    ctrl.current?.play();
  }, []);

  // Start the player once the dock (and its host element) is on the page.
  useEffect(() => {
    if (!listening) return;
    let gone = false;
    let advancing = false;
    loadApi().then((spotify) => {
      if (gone || !host.current) return;
      track.current = song;
      setPlayed(song);
      spotify.createController(host.current, { uri: uri(song), width: "100%", height: 80 }, (c) => {
        if (gone) { c.destroy(); return; }
        ctrl.current = c;
        c.addListener("ready", () => c.play());
        // When a song (or its 30-second preview) ends, move on to the next one.
        c.addListener("playback_update", ({ data }) => {
          const ended = data.duration > 0 && data.position >= data.duration - 400;
          if (ended && !advancing) {
            advancing = true;
            go(track.current + 1);
            window.setTimeout(() => (advancing = false), 1500);
          }
        });
      });
    });
    return () => {
      gone = true;
      ctrl.current?.destroy();
      ctrl.current = null;
    };
    // Only (re)start when the dock opens; song changes go through go().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening]);

  return (
    <>
      <dl className="lately" data-reveal>
        <div>
          <dt>On repeat</dt>
          <dd className="song">
            <span className="song-art" aria-hidden="true">
              {onRepeat.map((s, i) => (
                <Image key={s.id} src={s.art} alt="" width={64} height={64} className={stateOf(i, song, onRepeat.length)} />
              ))}
            </span>
            <Cycle tick={song} items={onRepeat.map((s) => <>{s.title}<small>{s.artist}</small></>)} />
            {!listening && (
              <button type="button" className="listen" onClick={() => setListening(true)}>
                <RiPlayFill aria-hidden="true" />Listen
              </button>
            )}
          </dd>
        </div>
        <div>
          <dt>Playing</dt>
          <dd><Cycle tick={tick} items={[...playing]} /></dd>
        </div>
        <div>
          <dt>Up next</dt>
          <dd><Cycle tick={tick} items={upNext.map((f) => <>{f.title}<small>{f.date}</small></>)} /></dd>
        </div>
      </dl>

      {listening && createPortal(
        <aside className="listen-dock" aria-label="Listen with Shreyas">
          <div className="listen-head">
            <span>Listening with Shreyas · {song + 1}/{onRepeat.length}</span>
            <Button variant="secondary" size="xs" iconOnly leadingIcon={RiSkipForwardFill} aria-label="Next song" onClick={() => go(track.current + 1)} />
            <Button variant="secondary" size="xs" iconOnly leadingIcon={RiCloseLine} aria-label="Stop listening" onClick={() => setListening(false)} />
          </div>
          <div className="listen-player"><div ref={host} /></div>
        </aside>,
        document.body,
      )}
    </>
  );
}
