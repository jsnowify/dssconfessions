import { useEffect, useState } from "react";
import Modal from "./Modal";
import { createShareCard, downloadBlob } from "../../utils/shareCard";

const SIZES = [
  { height: 1920, name: "Story", detail: "1080 × 1920" },
  { height: 1350, name: "Post", detail: "1080 × 1350" },
];

const canShareFiles = () => {
  try {
    return matchMedia("(pointer: coarse)").matches && Boolean(navigator.canShare?.({
      files: [new File([""], "say-it-loud.png", { type: "image/png" })],
    }));
  } catch {
    return false;
  }
};

export default function ShareDialog({ data, onClose, notify, initialHeight = 1920 }) {
  const [height, setHeight] = useState(initialHeight);
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [canShare] = useState(canShareFiles);
  const say = (message) => {
    setStatus(message);
    notify?.(message);
  };
  useEffect(() => {
    let active = true;
    let url;
    const generate = async () => {
      try {
        const blob = await createShareCard(data, height);
        url = URL.createObjectURL(blob);
        if (active) {
          setImage({ blob, url, height, data });
          setError("");
        } else URL.revokeObjectURL(url);
      } catch {
        if (active)
          setError("Image generation failed. Please close and try again.");
      }
    };
    void generate();
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [data, height]);
  const ready = !error && image?.height === height && image?.data === data;
  const share = async () => {
    if (!ready) return;
    try {
      const file = new File([image.blob], "say-it-loud.png", {
        type: "image/png",
      });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        say("Share sheet opened.");
      } else {
        downloadBlob(image.blob, "say-it-loud.png");
        say("Image downloaded. Share the saved PNG.");
      }
    } catch (e) {
      say(
        e.name === "AbortError"
          ? "Sharing cancelled."
          : "Sharing failed. Try Save image.",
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
  const save = () => {
    downloadBlob(image.blob, `say-it-loud-${height}.png`);
    say("Image saved to your downloads.");
  };
  return (
    <Modal title="Save for Instagram" onClose={onClose} className="save-modal">
      <div className="save-layout">
        <div className="save-preview">
          {error ? (
            <p role="alert">{error}</p>
          ) : ready ? (
            <img
              className="save-image"
              src={image.url}
              alt="Preview of the image you are saving"
              style={{ aspectRatio: "1080 / " + height }}
            />
          ) : (
            <div role="status" aria-label="Preparing your image" className="save-image save-image--waiting"
              style={{ aspectRatio: "1080 / " + height }} />
          )}
        </div>
        <fieldset className="save-sizes">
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
        <div className="save-actions">
          {canShare && (
            <button type="button" className="btn btn-primary save-main" disabled={!ready} onClick={share}>
              Share
            </button>
          )}
          <button type="button" className={`btn ${canShare ? "btn-paper" : "btn-primary save-main"}`} disabled={!ready} onClick={save}>
            Save image
          </button>
          <button type="button" className={`btn btn-paper ${canShare ? "" : "save-main"}`} onClick={copy}>
            Copy link
          </button>
          <p role="status" className="save-note text-meta">{status}</p>
          <p className="save-note text-meta">
            {canShare && "On iPhone, tap Share, then Save Image. "}
            Made on your device. We never upload this image.
          </p>
        </div>
      </div>
    </Modal>
  );
}
