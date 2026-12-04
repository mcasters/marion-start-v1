import { Category, ItemDarkBackground, Layout, Work } from "~/utils/type";
import s from "~/components/work/workPage.module.css";
import { getWorkLayout } from "~/utils/commonUtils";
import MonoDoubleLayout from "~/components/work/monoDoubleLayout";
import Gallery from "~/components/image/gallery/gallery";
import { TYPE } from "~/db/schema";
import { rootRouteId, useRouteContext } from "@tanstack/react-router";
import { getGalleryDataForWork } from "~/utils/imageUtils";
import { KEY_META } from "~/constants/admin";

interface Props {
  works: Work[];
  year?: string;
  category?: Category;
  type: TYPE.PAINTING | TYPE.SCULPTURE | TYPE.DRAWING;
}
export default function WorkPage({ works, year, category, type }: Props) {
  const { metas } = useRouteContext({ from: rootRouteId });
  const owner = metas.get(KEY_META.OWNER);
  const [itemLayout, itemDarkBackground] = getWorkLayout(metas, type);

  if (itemLayout === Layout.GALLERY) {
    const galleryData = getGalleryDataForWork(works, owner);
    return (
      <>
        <Intro type={type} category={category} year={year} />
        <div
          className={`${s.content} ${itemDarkBackground === ItemDarkBackground.TRUE ? s.darkBackground : ""}`}
        >
          <Gallery galleryData={galleryData} />
        </div>
      </>
    );
  } else {
    return (
      <>
        <Intro type={type} category={category} year={year} />
        <div
          className={`${s.content} ${itemLayout === Layout.DOUBLE ? s.doubleContent : undefined} ${itemDarkBackground === ItemDarkBackground.TRUE ? s.darkBackground : ""}`}
        >
          {works.map((work, i) => (
            <MonoDoubleLayout
              key={i}
              layout={itemLayout}
              work={work}
              owner={owner}
              priority={type === TYPE.SCULPTURE ? i < 2 : i < 4}
            />
          ))}
        </div>
      </>
    );
  }
}

interface IntroProps {
  type: TYPE.PAINTING | TYPE.SCULPTURE | TYPE.DRAWING;
  category?: Category;
  year?: string;
}

function Intro({ type, category, year }: IntroProps) {
  const title = `${type[0].toUpperCase()}${type.slice(1)}`;
  const subTitle = year
    ? year
    : category
      ? category.value === "Sans catégorie"
        ? category.value
        : `Série ${category?.value}`
      : "";

  return (
    <>
      <h1 className="hidden">{`${title} - ${subTitle}`}</h1>
      <div className={s.infoCategory}>
        <h2 className={s.tagTitle}>{year || category?.value}</h2>
        {category && (category.title !== "" || category.text !== "") && (
          <div className={s.categoryContent}>
            <h3>{category.title}</h3>
            <br />
            <p>{category.text}</p>
          </div>
        )}
      </div>
    </>
  );
}
