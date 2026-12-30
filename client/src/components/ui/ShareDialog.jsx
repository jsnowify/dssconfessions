import { useEffect, useRef, useState } from "react";
import Doodle from "./Doodle";
import Modal from "./Modal";
import { ShareImageSkeleton } from "./Skeletons";
import { downloadBlob, prepareShareCard } from "../../utils/shareCard";
import { MAX_PARTS } from "../../utils/shareParts";
import { zip } from "../../utils/zip";

const SIZES = [
  { height: 1920, name: "Story", detail: "1080 × 1920" },
  { height: 1350, name: "Post", detail: "1080 × 1350" },
];

const isTouch = () => matchMedia("(pointer: coarse)").matches;
// Safari, and every browser on an iPhone, keeps only one download per tap.
const isApple = () => /apple/i.test(navigator.vendor);
const canShareFiles = () => {
  try {
    return isTouch() && Boolean(navigator.canShare?.({
      files: [new File([""], "say-it-loud.png", { type: "image/png" })],
    }));
  } catch {
    return false;
  }
};

// Every part of a long confession, side by side as Instagram and TikTok show them.
function PartsPreview({ images, count, height }) {
  const strip = useRef(null);
  const [part, setPart] = useState(0);
  const show = (index) => {
    strip.current.scrollTo({ left: index * strip.current.firstElementChild.offsetWidth });
  };
  return (
    <>
      <ol
        ref={strip}
        className="save-strip no-scrollbar"
        tabIndex={0}
        aria-label={`Preview of all ${count} parts`}
        onScroll={({ currentTarget: node }) =>
          setPart(Math.round(node.scrollLeft / node.firstElementChild.offsetWidth))
        }
      >
        {Array.from({ length: count }, (_, i) => (
          <li key={i} aria-hidden={i > images.length || undefined}>
            {images[i]
              ? <img src={images[i].url} alt={`Preview of part ${i + 1} of ${count}`} />
              : <ShareImageSkeleton height={height} />}
          </li>
        ))}
      </ol>
      <div className="save-steps">
        <button type="button" className="btn btn-paper" aria-label="Previous part" disabled={part === 0} onClick={() => show(part - 1)}>
          <Doodle kind="back" />
        </button>
        <p className="text-label" aria-live="polite">Part {part + 1} of {count}</p>
        <button type="button" className="btn btn-paper" aria-label="Next part" disabled={part === count - 1} onClick={() => show(part + 1)}>
          <Doodle kind="back" className="-scale-x-100" />
        </button>
      </div>
    </>
  );
}

export default function ShareDialog({ data, onClose, notify, initialHeight = 1920 }) {
  const [height, setHeight] = useState(initialHeight);
  // One picture, or every part of a confession too long for one.
  const [made, setMade] = useState({ images: [] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [sharesFiles] = useState(canShareFiles);
  const say = (message) => {
    setStatus(message);
    notify?.(message);
  };
  useEffect(() => {
    let active = true;
    const urls = [];
    const generate = async () => {
      try {
        const { count, draw } = await prepareShareCard(data, height);
        const images = [];
        if (active) setMade({ images, count, height, data });
        for (let i = 0; i < count && active; i++) {
          const blob = await draw(i);
          if (!active) return;
          const url = URL.createObjectURL(blob);
          urls.push(url);
          images.push({ blob, url });
          setMade({ images: [...images], count, height, data });
        }
        if (active) setError("");
      } catch {
        if (active)
          setError("Image generation failed. Please close and try again.");
      }
    };
    void generate();
    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [data, height]);
  const { images, count } = made;
  const ready = !error && made.height === height && made.data === data && images.length === count;
  const isLong = count > 1;
  const canShare = sharesFiles && (isApple() || !(count > MAX_PARTS));
  // On an iPhone the share sheet is also what saves every part to Photos. An app's
  // built-in browser may have no share sheet, but a picture can still be held.
  const oneTap = isLong && isApple() && isTouch();
  const holdToSave = oneTap && !canShare;
  const making = isLong && !ready && !error && `Making part ${images.length + 1} of ${count}`;
  const fileName = (i) => isLong ? `say-it-loud-${i + 1}-of-${count}.png` : "say-it-loud.png";
  const makeFiles = () => images.map(({ blob }, i) => new File([blob], fileName(i), {
    type: "image/png",
  }));
  const share = async () => {
    if (!ready) return;
    try {
      const files = makeFiles();
      if (navigator.share && navigator.canShare?.({ files })) {
        await navigator.share({ files });
        say("Share sheet opened.");
      } else if (oneTap) say("Press and hold each part to save it.");
      else await save();
    } catch (e) {
      say(
        e.name === "AbortError"
          ? "Sharing cancelled."
          : oneTap ? "Sharing failed. Press and hold each part to save it."
            : `Sharing failed. Try ${isLong ? "Save all" : "Save image"}.`,
      );
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/confession/${data.id}`,
      );
      say("Confession link copied.");
    } catch {
      say("Copy failed. Copy the confession link from your address bar.");
    }
  };
  const save = async () => {
    if (!isLong) {
      downloadBlob(images[0].blob, `say-it-loud-${height}.png`);
      say("Image saved to your downloads.");
      return;
    }
    setSaving(true);
    if (isApple()) {
      downloadBlob(await zip(makeFiles()), `say-it-loud-${count}-parts.zip`);
      setSaving(false);
      say(`All ${count} parts saved in one ZIP file.`);
      return;
    }
    for (const [i, { blob }] of images.entries()) {
      // Browsers drop downloads that start in the same moment.
      if (i) await new Promise((resolve) => setTimeout(resolve, 300));
      downloadBlob(blob, fileName(i));
    }
    setSaving(false);
    say(`All ${count} parts saved to your downloads.`);
  };
  return (
    <Modal title="Save for Instagram" onClose={onClose} className="save-modal">
      <div className="save-layout">
        <div className={`save-preview ${isLong && !error ? "save-preview--parts" : ""}`}>
          {error ? (
            <p role="alert">{error}</p>
          ) : isLong ? (
            <PartsPreview images={images} count={count} height={height} />
          ) : ready ? (
            <img
              className="save-image"
              src={images[0].url}
              alt="Preview of the image you are saving"
              style={{ aspectRatio: "1080 / " + height }}
            />
          ) : (
            <ShareImageSkeleton height={height} />
          )}
        </div>
        {isLong ? (
          <div className="save-sizes save-sizes--one">
            <p className="text-label">Size</p>
            <div className="save-size">
              <span className="save-size__shape" style={{ aspectRatio: "1080 / " + height }} />
              <span>
                <strong className="block text-body">Story and TikTok</strong>
                <span className="block text-meta text-(--ink-soft)">1080 × 1920, {count} parts</span>
              </span>
            </div>
          </div>
        ) : (
          <fieldset className={`save-sizes ${count ? "" : "invisible"}`}>
            <legend className="text-label">Size</legend>
            {SIZES.map((size) => (
              <label key={size.height} className="save-size">
                <input
                  type="radio"
                  name="share-size"
                  className="sr-only"
                  checked={height === size.height}
                  onChange={() => {
                    setError("");
                    setStatus("");
                    setHeight(size.height);
                  }}
                />
                <span className="save-size__shape" style={{ aspectRatio: "1080 / " + size.height }} />
                <span>
                  <strong className="block text-body">{size.name}</strong>
                  <span className="block text-meta text-(--ink-soft)">{size.detail}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
        <div className="save-actions">
          {canShare && (
            <button type="button" className="btn btn-primary save-main" disabled={!ready} onClick={share}>
              {making || (oneTap ? `Save or share all ${count}` : isLong ? `Share all ${count}` : "Share")}
            </button>
          )}
          {!oneTap && (
            <button type="button" className={`btn ${canShare ? "btn-paper" : "btn-primary save-main"}`} disabled={!ready || saving} onClick={save}>
              {(!canShare && making) || (isLong ? `Save all ${count}` : "Save image")}
            </button>
          )}
          <button type="button" className={`btn btn-paper ${canShare && !oneTap ? "" : "save-main"}`} onClick={copy}>
            Copy link
          </button>
          <p role="status" className="save-note text-meta">{status}</p>
          <p className="save-note text-meta">
            {holdToSave ? "Press and hold each part, then tap Save to Photos. "
              : oneTap ? `Tap the blue button, then Save ${count} Images. `
                : canShare && !isLong && "On iPhone, tap Share, then Save Image. "}
            Made on your device. We never upload {isLong ? "these images" : "this image"}.
          </p>
        </div>
      </div>
    </Modal>
  );
}
