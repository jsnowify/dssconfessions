import { Cover } from "./Skeletons";
import React, { useEffect, useRef, useState } from "react";
import Vinyl from "./Vinyl";
import Doodle from "./Doodle";
import PokeButton from "./PokeButton";
import CardFrame from "./CardFrame";
import ThemedMessage from "./ThemedMessage";
import { themeOf } from "../../theme/themes";
import { cardPastel } from "../../utils/pastel";
import { messageSize, normalizeWhitespace } from "../../utils/confession-spacing.mjs";
import { recipientLabel, getSpecialRecipientRole } from "../../utils/confession-labels";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export const ConfessionCard = React.memo(
  ({ data = {}, onClick, isPreview = false, full = false, onToast, firstScreen = false }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [failedImage, setFailedImage] = useState(null);
    const [hasOverflow, setHasOverflow] = useState(false);
    const [isCut, setIsCut] = useState(false);
    const [songFirst, setSongFirst] = useState(false);
    const messageRef = useRef(null);
    const theme = themeOf(data);
    const content = normalizeWhitespace(data?.content || "").trim();
    // Feed previews spend their five lines on words, not blank lines.
    const preview = content.replace(/\n+/g, "\n");
    const isTall = content.length > 120 || preview.split("\n").length > 5;
    const isLongContent =
      isTall ||
      hasOverflow ||
      isExpanded;
    useEffect(() => {
      // These cards already show Read more; measuring their clamped text only
      // adds a layout read and observer callback for every feed/search result.
      if (full || isExpanded || isTall) return;
      const node = messageRef.current;
      if (!node) return;
      let active = true;
      const measure = () => {
        if (active) setHasOverflow(node.scrollHeight > node.clientHeight + 1);
      };
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      // A late font can shorten the text without changing the clamped height.
      document.fonts?.ready.then(measure);
      return () => {
        active = false;
        observer.disconnect();
      };
    }, [content, isExpanded, full, isTall]);
    // An opened card in a feed stops at a set number of lines. Longer letters
    // continue on their own page, so one card can never take over the feed.
    useEffect(() => {
      if (full || !isExpanded) return;
      const node = messageRef.current;
      const observer = new ResizeObserver(() =>
        setIsCut(node.scrollHeight > node.clientHeight + 2),
      );
      observer.observe(node);
      return () => observer.disconnect();
    }, [content, isExpanded, full]);
    const songTitle =
      data?.song_name || (isPreview ? "Choose a soundtrack" : "Untitled Track");
    const artistName =
      data?.artist_name ||
      (isPreview ? "Search Spotify" : "Unknown artist");
    const date = new Date(data?.created_at);
    const dateLabel = Number.isNaN(date.getTime())
      ? ""
      : dateFormatter.format(date);
    const specialRole = getSpecialRecipientRole(data?.recipient_to);
    const replyCount = Math.max(0, Number(data?.reply_count) || 0);
    const handleCardClick = () => {
      if (!isPreview && onClick) onClick();
    };

    const songStrip = (
      <div className="song-strip">
        <button
          type="button"
          className="play-button"
          aria-label={`Play ${songTitle} by ${artistName}`}
          title="Open music player"
          disabled={isPreview || !onClick}
          onClick={(event) => {
            event.stopPropagation();
            if (onClick) onClick();
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="currentColor"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
        <span className="album-wrap">
          <span className="album-vinyl">
            <Vinyl size="32px" />
          </span>
          {data?.album_art && failedImage !== data.album_art ? (
            <Cover
              src={data.album_art}
              size={44}
              alt=""
              className="album-thumb"
              onError={() => setFailedImage(data.album_art)}
            />
          ) : (
            <span className="album-fallback">
              <Vinyl size="30px" label="var(--pink)" />
            </span>
          )}
        </span>
        <div className="song-strip__copy">
          <span className="song-title font-bold" title={songTitle}>
            {songTitle}
          </span>
          <span className="song-artist" title={artistName}>
            {artistName}
          </span>
        </div>
      </div>
    );

    return (
      <article
        style={theme
          ? { "--rim-top": theme.rim[0], "--rim-side": theme.rim[1], "--rim-bottom": theme.rim[2] }
          : { "--tile": cardPastel(data.id) }}
        className={`record-card ${isPreview ? "record-card--preview" : ""} ${full ? "record-card--full" : ""} ${theme ? "record-card--themed" : ""}`}
      >
        <div className="record-card__clip">
          <div
            className="card record-card__face text-left"
            onClick={handleCardClick}
          >
            {theme && <CardFrame theme={theme.id} color={theme.color} large={full} inline={firstScreen} />}
            <header className="record-card__header flex-wrap">
              <div className="record-card__to">
                <span
                  className="tag-to font-bold uppercase tracking-wider"
                  title={recipientLabel(data) || "......"}
                >
                  <Doodle kind="note" />
                  <span className="truncate">
                    To: {recipientLabel(data) || "......"}
                  </span>
                </span>
                {specialRole && (
                  <span
                    className={`special-role-tag ${specialRole.className}`}
                    title={specialRole.title}
                  >
                    <span aria-hidden="true">{specialRole.icon}</span>
                    <span>{specialRole.label}</span>
                  </span>
                )}
              </div>
              {isPreview || !dateLabel ? (
                <span className="record-date shrink-0">{isPreview ? "PREVIEW" : ""}</span>
              ) : (
                <time className="record-date shrink-0" dateTime={date.toISOString()}>{dateLabel}</time>
              )}
            </header>
            {songFirst && songStrip}
            {theme && full ? <ThemedMessage content={content} onLong={setSongFirst} /> : <div className="record-message">
              <p
                ref={messageRef}
                data-size={full ? undefined : messageSize(preview)}
                className={`read-text whitespace-pre-line ${full ? "" : isExpanded ? "message-open" : "line-clamp-5"}`}
              >
                {theme && isExpanded ? `"${content}"` : full || isExpanded
                  ? content.split("\n\n").map((text, i, all) => (
                      <span key={i} className="read-paragraph">
                        {i === 0 && "\""}{text}{i === all.length - 1 && "\""}
                      </span>
                    ))
                  : `"${preview || "Your untold words..."}"`}
              </p>
              {isLongContent && !full && (
                <div className="read-actions">
                <button
                  type="button"
                  className="read-more"
                  aria-expanded={isExpanded}
                  onClick={(event) => {
                    event.stopPropagation();
                    setIsExpanded(!isExpanded);
                  }}
                >
                  <span className="read-more__label">
                    {isExpanded ? "Show less" : "Read more"}
                    <Doodle kind="underline" />
                  </span>
                  <Doodle kind="unfold" className="read-more__arrow" />
                </button>
                {isExpanded && isCut && onClick && (
                  <button
                    type="button"
                    className="btn btn-paper read-full"
                    onClick={(event) => {
                      event.stopPropagation();
                      onClick();
                    }}
                  >
                    Read full letter
                  </button>
                )}
                </div>
              )}
            </div>}
            <div className="record-card__bottom">
              {!songFirst && songStrip}
              <footer className="record-card__footer uppercase tracking-wider flex items-center justify-between gap-2">
                <span className="truncate max-w-45">
                  from: {data?.sender_from || "Anonymous"}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <PokeButton
                    confessionId={data?.id}
                    initialCount={data?.poke_count}
                    isPreview={isPreview}
                    onToast={onToast}
                  />
                  {isPreview && <span className="hidden sm:inline">mixtape</span>}
                </div>
              </footer>
              {!isPreview && replyCount > 0 && (
                <button
                  type="button"
                  className="reply-badge"
                  aria-label={`${replyCount} ${replyCount === 1 ? "song reply" : "song replies"}. Open tracklist`}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (full) document.getElementById("song-tracklist")?.scrollIntoView({
                      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                      block: "start",
                    });
                    else onClick?.();
                  }}
                >
                  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                    <path d="M12 8v6m0-6 3-1v6" />
                    <path d="M12 14c0 1-3 1.5-3 0s3-1.5 3 0Zm3-1c0 1 3 .5 3-1s-3 0-3 1Z" />
                  </svg>
                  <span>{replyCount} {replyCount === 1 ? "song reply" : "song replies"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  },
);
