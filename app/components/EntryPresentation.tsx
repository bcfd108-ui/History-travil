import Link from "next/link";
import {
  type EntryPresentation, type PresentationCard,
} from "@/lib/entry-presentation";

export function AtAGlance({ view }: { view: EntryPresentation }) {
  if (!view.dates.length && !view.place && !view.glance.length) return null;
  return (
    <section className={`entry-sample-summary${view.quiet ? " entry-sample-quiet" : ""}`} aria-label="At a glance" data-entry-presentation="glance">
      <h2>At a glance</h2>
      <dl className="entry-sample-facts">
        {view.dates.length > 0 && <div><dt>Dates</dt><dd>{view.dates.join(" · ")}</dd></div>}
        {view.place && <div><dt>Place</dt><dd>{view.place}</dd></div>}
        {view.glance.length > 0 && (
          <div><dt>{view.remote ? "Reading" : "What to see"}</dt>
            <dd>{view.glance.map((item, i) => <span key={i}>{item.text}</span>)}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}

export function EntryTimeline({ view }: { view: EntryPresentation }) {
  if (!view.events.length) return null;
  return (
    <section className={`entry-sample-timeline${view.quiet ? " entry-sample-quiet" : ""}`} data-entry-presentation="timeline">
      <h2>Timeline</h2>
      <ol aria-label="Dated events in chronological order">
        {view.events.map((event, i) => (
          <li key={i} data-source-field={event.field}>
            <span className="entry-sample-date">{event.date}</span>
            <p>{event.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function PrimaryVoice({ view }: { view: EntryPresentation }) {
  if (!view.quote) return null;
  const quote = view.quote;
  return (
    <figure className={`entry-sample-voice${view.quiet ? " entry-sample-quiet" : ""}`} data-entry-presentation="primary-voice" data-source-field={quote.field}>
      <h2>In their words</h2>
      <blockquote><p>“{quote.text}”</p></blockquote>
      <figcaption>
        <p className="entry-sample-attribution">{quote.attribution}</p>
        {quote.context && <p>{quote.context}</p>}
      </figcaption>
    </figure>
  );
}

export function PresentationConnections({ cards, quiet }: { cards: PresentationCard[]; quiet: boolean }) {
  if (!cards.length) return null;
  return (
    <div className={`entry-sample-connections${quiet ? " entry-sample-quiet" : ""}`} data-entry-presentation="connection-cards">
      {cards.map(card => (
        <article className="entry-sample-card" key={card.site.slug} data-connected-slug={card.site.slug}>
          {card.photo && (
            <figure className="entry-sample-card-photo" data-photo-source={card.photo.sourceUrl} data-assignment={card.photo.rowId}>
              <img src={card.photo.src} alt={card.photo.alt} width={card.photo.width} height={card.photo.height} loading="lazy" decoding="async" />
              <figcaption>
                <span>{card.photo.caption}</span>
                <span className="entry-sample-credit" data-photo-credit>{card.photo.credit}
                  {" · "}<a href={card.photo.licenseUrl}>{card.photo.license}</a>
                  {card.photo.modificationNote && <>{" · "}{card.photo.modificationNote}</>}
                  {" · "}<a href={card.photo.sourceUrl}>{card.photo.sourceName}</a>
                </span>
              </figcaption>
            </figure>
          )}
          <div className="entry-sample-card-copy">
            <h3><Link href={card.href}>{card.title}</Link></h3>
            <p>{card.connection}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
