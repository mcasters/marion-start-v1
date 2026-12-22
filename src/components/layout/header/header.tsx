import Nav1 from "~/components/layout/header/nav1/nav1";
import Nav2 from "~/components/layout/header/nav2/nav2";
import s from "~/components/layout/header/header.module.css";

type Props = {
  themePage: "work" | "other";
};

export default function Header({ themePage }: Props) {
  return (
    <header className={s.header}>
      <Nav1 fixed={true} themePage={themePage} />
      <Nav2 fixed={true} themePage={themePage} />
    </header>
  );
}
