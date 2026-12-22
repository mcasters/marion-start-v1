import { LAYOUT as L } from "~/constants";
import Nav1 from "~/components/layout/header/nav1/nav1";
import Nav2 from "~/components/layout/header/nav2/nav2";
import s from "~/components/layout/header/header.module.css";
import useElementIsUpTo from "~/components/hooks/useElementIsUpTo";

type Props = {
  isPlainHomeLayout: boolean;
  title: string;
  introduction: string;
};

export default function HomeHeader({
  isPlainHomeLayout,
  title,
  introduction,
}: Props) {
  const { isUpTo: titleGone, ref: titleRef } = useElementIsUpTo(L.LINE_HEIGHT);
  const { isUpTo: introGone, ref: introRef } = useElementIsUpTo(
    L.LINE_HEIGHT + L.NAV_1_HEIGHT,
  );

  return (
    <header className={isPlainHomeLayout ? s.plainHomeHeader : s.header}>
      {!isPlainHomeLayout && <div className={s.gradient}></div>}
      <section ref={titleRef} className={s.titleSection}>
        <h1>{title}</h1>
      </section>
      <Nav1 fixed={titleGone} themePage="home" />
      <div
        style={{
          display: titleGone ? "block" : "none",
          height: L.NAV_1_HEIGHT,
        }}
      />
      <section ref={introRef} className={s.intro}>
        <p>{introduction}</p>
      </section>
      <Nav2 fixed={introGone} themePage="home" />
      <div
        style={{
          display: introGone ? "block" : "none",
          height: L.NAV_2_HEIGHT,
        }}
      />
    </header>
  );
}
