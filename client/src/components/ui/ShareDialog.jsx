import { CardSkeleton } from "./Skeletons";
import { useEffect, useState } from "react";
import Modal from "./Modal";
import Select from "./Select";
import { createShareCard, downloadBlob } from "../../utils/shareCard";

const SIZE_OPTIONS = [
  {
    value: "1350",
    label: "Portrait · 1080 × 1350",
    description: "Standard feed post (4:5)",
  },
  {
    value: "1920",
    label: "Story · 1080 × 1920",
    description: "Full vertical story (9:16)",
  },
];

export default function ShareDialog({ data, onClose, notify, initialHeight = 1350 }) {
  const [height, setHeight] = useState(initialHeight);
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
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
          : "Sharing failed. Try Download PNG.",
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
  return (
    <Modal title="Share this record" onClose={onClose}>
      <div className="mb-5">
        <Select
          id="share-size"
          label="Image size"
          options={SIZE_OPTIONS}
          value={String(height)}
          onChange={(val) => {
            setError("");
            setStatus("");
            setHeight(Number(val));
          }}
        />
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : ready ? (
        <img
          className="share-image"
          src={image.url}
          alt="Confession share card preview"
        />
      ) : (
        <div role="status" aria-label="Preparing share image" className="share-image share-placeholder"
          style={{ aspectRatio: "1080 / " + height, width: "min(100%, " + (52 * 1080 / height) + "dvh)" }}>
          <CardSkeleton />
        </div>
      )}
      <div className="feature-actions mt-5">
        <button
          type="button"
          className="btn btn-primary px-4"
          disabled={!ready}
          onClick={share}
        >
          Share
        </button>
        <button
          type="button"
          className="btn btn-paper px-4"
          disabled={!ready}
          onClick={() => {
            downloadBlob(image.blob, `say-it-loud-${height}.png`);
            say("PNG downloaded.");
          }}
        >
          Download PNG
        </button>
        <button type="button" className="btn btn-paper px-4" onClick={copy}>
          Copy link
        </button>
      </div>
      <p role="status" className="mt-3">
        {status}
      </p>
      <p className="mt-4 text-meta">
        On iPhone or iPad, tap Share, then Save Image. You can also touch and hold
        the preview to save it.
      </p>
      <p className="mt-3 text-meta">
        Created on your device. We never upload this image.
      </p>
    </Modal>
  );
}
