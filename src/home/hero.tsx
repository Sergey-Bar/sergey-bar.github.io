import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons";
import { PageControls } from "@/components/page-controls";
import { MailIcon } from "@/home/icons";
import { hero, images } from "@/content/hero";
import { proofRow } from "@/content/metrics";
import { contact, site } from "@/content/site";

/**
 * The top of the screen: who, what, three outcomes that back it, and the ways
 * to act on it. Everything is on the first frame, so the page's largest paint
 * is the real content.
 */
export function Hero() {
  return (
    <header className="hero">
      <div className="hero-portrait">
        <span className="portrait-glow" aria-hidden="true" />
        <span className="portrait-ring" aria-hidden="true" />
        <span className="portrait-disc">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
          <img src={images.portrait} alt={site.name} width={480} height={480} fetchPriority="high" className="portrait-img" />
        </span>
      </div>
      <div className="hero-text">
        <h1 className="hero-name">{site.name}</h1>
        <p className="hero-role">{site.role}</p>
        <p className="hero-stack">{site.stack}</p>
        <p className="hero-pitch">{hero.positioning}</p>
      </div>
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
      <ul className="hero-links" aria-label="Contact">
        <li>
          <a href={contact.linkedin} className="action action-primary" aria-label="LinkedIn" title="LinkedIn">
            <LinkedInIcon size={20} />
          </a>
        </li>
        <li>
          <a href={`mailto:${contact.email}`} className="action action-secondary" aria-label="Email" title="Email">
            <MailIcon size={20} />
          </a>
        </li>
        <li>
          <a href={contact.github} className="action action-secondary" aria-label="GitHub" title="GitHub">
            <GitHubIcon size={20} />
          </a>
        </li>
      </ul>
      <PageControls />
    </header>
  );
}
