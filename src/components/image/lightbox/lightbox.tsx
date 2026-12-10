import { Lightbox as YetLightbox } from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/styles.css";
import { Infos, Slide, Work } from "~/utils/type";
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
      open={index > -1}
      close={onClose}
      slides={slides}
      render={{
        buttonPrev: slides.length <= 1 ? () => null : undefined,
        buttonNext: slides.length <= 1 ? () => null : undefined,
        slideFooter: ({ slide }) => {
          if ("infos" in slide)
            return (
              <div
                style={{
                  flexShrink: 0,
                  width: "100%",
                  paddingTop: 6,
                  lineHeight: 1.2,
                  zIndex: 10,
                  backgroundColor: structTheme.general.lightbox,
                }}
              >
                {InfosLightbox(slide.infos as Infos)}
              </div>
            );
        },
      }}
      controller={{
        closeOnPullUp: true,
        closeOnPullDown: true,
        closeOnBackdropClick: true,
      }}
      plugins={[Zoom]}
      zoom={{
        scrollToZoom: true,
        maxZoomPixelRatio: 2,
        zoomInMultiplier: 1.5,
        doubleTapDelay: 300,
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
    />
  );
}
const InfosLightbox = (infos: Infos) => {
  return infos.work
    ? LongInfos(infos.work)
    : ShortInfos(infos.title, infos.year);
};

const ShortInfos = (title: string, year: number) => (
  <p>
    <span>
      <strong>{title}</strong>
    </span>{" "}
    - {year}
  </p>
);

// For gallery Lightbox
const LongInfos = (work: Work) => (
  <p>
    <>
      <span>
        <strong>{work.title}</strong>
      </span>
      {` - ${work.technique} - ${getSizeText(work)} - `}
      <time>{new Date(work.date).getFullYear()}</time>
      <br />
      {work.description !== "" && <span>{work.description}</span>}
      {work.description && (work.isToSell || work.sold) && <span>{" - "}</span>}
      {work.isToSell && (
        <span>{work.price ? `Prix : ${work.price} euros` : "À vendre"}</span>
      )}
      {work.sold && (
        <span>
          {work.price ? `Prix : ${work.price} euros - Vendu` : "Vendu"}
        </span>
      )}
    </>
  </p>
);
