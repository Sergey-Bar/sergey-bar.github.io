import { Fragment, type CSSProperties } from "react";

import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons";
import { MailIcon } from "@/home/icons";
import { employers, hero, images } from "@/content/hero";
import { proofRow } from "@/content/metrics";
import { recommendations } from "@/content/recommendations";
import { contact, site } from "@/content/site";

/** The statement as sentences, one a line, each word numbered across the whole of it. */
let count = 0;
const pitch = hero.positioning
  .split(/(?<=\.) /)
  .map((sentence) => sentence.split(" ").map((word) => ({ word, i: count++ })));

/**
 * The top of the page: who, what, and the two ways to act on it, beside the
 * portrait, with the employers underneath. Everything is on the first frame:
 * no entrance holds the name or the photo back, so the page's largest paint
 * is the real content.
 */
export function Hero() {
  // The one recommendation set large: a sentence from a direct manager, as written.
  const voice = recommendations.find((r) => r.pull);
  if (voice?.pull && !voice.quote.includes(voice.pull)) {
    throw new Error("hero: the pulled sentence is not in the recommendation it is quoted from");
  }
  return (
    <header className="hero">
      <div className="hero-grid">
        <div className="hero-text">
          <h1 id="hero-heading" className="hero-name" tabIndex={-1}>
            {site.name}
          </h1>
          <p className="hero-role">{site.role}</p>
          <p className="hero-stack">{site.stack}</p>
          {/* A span a word, so the opening screen can bring the statement in word by
              word. A screen reader gets the sentence whole, not eleven stops. */}
          <p className="hero-pitch">
            <span className="sr-only">{hero.positioning}</span>
            <span aria-hidden="true">
              {pitch.map((sentence) => (
                <span key={sentence[0].i} className="line">
                  {sentence.map(({ word, i }) => (
                    <Fragment key={i}>
                      <span className="word" style={{ "--i": i } as CSSProperties}>
                        {word}
                      </span>{" "}
                    </Fragment>
                  ))}
                </span>
              ))}
            </span>
          </p>
          {/* The pitch, backed at once: three outcomes read from the record. */}
          <ul className="hero-proof" aria-label="Outcomes">
            {proofRow
              .filter((metric) => metric.hero)
              .map((metric) => (
                <li key={metric.label}>
                  <strong>{metric.value}</strong>
                  <span>{metric.hero}</span>
                </li>
              ))}
          </ul>
          {/* Three plain ways to reach the person, nothing louder than the name. */}
          <ul className="hero-links" aria-label="Contact">
            <li>
              <a href={contact.linkedin} className="action action-secondary">
                <LinkedInIcon size={16} />
                LinkedIn
              </a>
            </li>
            <li>
              <a href={`mailto:${contact.email}`} className="action action-secondary">
                <MailIcon size={16} />
                Email
              </a>
            </li>
            <li>
              <a href={contact.github} className="action action-secondary">
                <GitHubIcon size={16} />
                GitHub
              </a>
            </li>
          </ul>
        </div>
        <div className="hero-portrait">
          <span className="portrait-glow" aria-hidden="true" />
          <span className="portrait-ring" aria-hidden="true" />
          <span className="portrait-disc">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
            <img
              src={images.portrait}
              alt={site.name}
              width={480}
              height={480}
              fetchPriority="high"
              className="portrait-img"
            />
          </span>
        </div>
      </div>

      <div className="hero-employers">
        <p className="data">Experience across teams at</p>
        <ul className="employers" aria-label="Employers">
          {employers.map((employer) => (
            <li key={employer.name} title={employer.name}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, brand assets */}
              <img
                src={employer.logo}
                alt={employer.name}
                width={employer.iw}
                height={employer.ih}
                style={{ height: employer.h, width: "auto" }}
              />
            </li>
          ))}
        </ul>
      </div>

      {voice?.pull ? (
        <figure className="hero-quote">
          <blockquote>
            <p>&ldquo;{voice.pull}&rdquo;</p>
          </blockquote>
          <figcaption>
            <strong>{voice.name}</strong>
            <span>{voice.relationship}</span>
            <a href="#recommendations" className="link-underline">
              Read all {recommendations.length} recommendations
            </a>
          </figcaption>
        </figure>
      ) : null}
    </header>
  );
}
