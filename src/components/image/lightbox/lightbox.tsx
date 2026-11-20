import { Lightbox as YetLightbox } from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/styles.css";
import { Work, Slide } from "~/lib/type";
import { getSizeText } from "~/utils/commonUtils";
import { rootRouteId, useRouteContext } from "@tanstack/react-router";
import s from "./lightbox.module.css";

type Props = {
  slides: Slide[];
  index: number;
  onClose: () => void;
};

export default function Lightbox({ slides, index, onClose }: Props) {
  const { structTheme } = useRouteContext({ from: rootRouteId });

  return (
    <YetLightbox
      className={s.lightbox}
      index={index}
      open={index >= 0}
      close={onClose}
      slides={slides}
      render={{
        buttonPrev: slides.length <= 1 ? () => null : undefined,
        buttonNext: slides.length <= 1 ? () => null : undefined,
        slideFooter: ({ slide }) => (
          <div
            style={{
              flexShrink: 0,
              width: "100%",
              paddingTop: 6,
              lineHeight: 1.2,
              zIndex: 10,
              backgroundColor: structTheme.general.lightbox,
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            {"work" in slide && <LongInfoLightbox work={slide.work as Work} />}
            {"title" in slide && "year" in slide && (
              <InfoLightbox
                title={slide.title as string}
                year={slide.year as number}
              />
            )}
          </div>
        ),
      }}
      styles={{
        container: {
          backgroundColor: structTheme.general.lightbox,
          color: structTheme.general.lightboxText,
          padding: "15px 15px 6px 15px",
        },
        slide: {
          flexDirection: "column",
          padding: 0,
        },
        icon: { color: structTheme.general.lightboxText },
      }}
      plugins={[Zoom]}
      zoom={{
        scrollToZoom: true,
        maxZoomPixelRatio: 2,
        zoomInMultiplier: 1.5,
        doubleTapDelay: 300,
      }}
    />
  );
}

const InfoLightbox = ({ title, year }: { title: string; year: number }) => (
  <p>
    <span>
      <strong>{title}</strong>
    </span>{" "}
    - {year}
  </p>
);

// For gallery Lightbox
const LongInfoLightbox = ({ work }: { work: Work }) => (
  <p>
    {work && (
      <>
        <span>
          <strong>{work.title}</strong>
        </span>
        {` - ${work.technique} - ${getSizeText(work)} - `}
        <time>{new Date(work.date).getFullYear()}</time>
        <br />
        {work.description !== "" && <span>{work.description}</span>}
        {work.description && (work.isToSell || work.sold) && (
          <span>{" - "}</span>
        )}
        {work.isToSell && (
          <span>{work.price ? `Prix : ${work.price} euros` : "À vendre"}</span>
        )}
        {work.sold && (
          <span>
            {work.price ? `Prix : ${work.price} euros - Vendu` : "Vendu"}
          </span>
        )}
      </>
    )}
  </p>
);
