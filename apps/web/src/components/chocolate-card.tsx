import Image from "next/image";
import { ChocolateLink } from "@/components/chocolate-navigation";
import { RatingDisplay } from "@/components/rating-display";
import { getShellTypes } from "@/lib/shell-types";
import type { ChocolateSummary } from "@/types/chocolate";

type ChocolateCardProps = {
  chocolate: ChocolateSummary;
  priority?: boolean;
  showYear?: boolean;
};

export function ChocolateCard({ chocolate, priority = false, showYear = true }: ChocolateCardProps) {
  const shellLabel = getShellTypes(chocolate).map(({ name }) => name).join(" / ");
  const meta = [shellLabel, showYear ? chocolate.productionYear : null].filter(Boolean).join(" · ");
  return (
    <article className="chocolate-card reveal-on-scroll">
      <ChocolateLink
        className="chocolate-card__link"
        href={`/chokolade/${chocolate.slug}`}
        aria-label={`Se ${chocolate.title}`}
      >
        <div className="chocolate-card__media">
          {chocolate.image ? (
            <Image
              src={chocolate.image.src}
              alt={chocolate.image.alt || chocolate.title}
              fill
              sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 42vw"
              className="chocolate-card__image"
              priority={priority}
            />
          ) : (
            <div className="chocolate-card__placeholder" aria-hidden="true" />
          )}
          {chocolate.badge ? (
            <span className="chocolate-card__badge">{chocolate.badge}</span>
          ) : null}
        </div>
        <div className="chocolate-card__content">
          {meta && <p className="eyebrow chocolate-card__meta">{meta}</p>}
          <h3>{chocolate.title}</h3>
          {chocolate.description && chocolate.description !== chocolate.title ? (
            <p className="chocolate-card__description">{chocolate.description}</p>
          ) : null}
          <RatingDisplay
            average={chocolate.rating.average}
            count={chocolate.rating.count}
            compact
          />
        </div>
      </ChocolateLink>
    </article>
  );
}
