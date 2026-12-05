import s from "~/components/admin/theme/adminTheme.module.css";
import { OnlyString, Theme } from "~/utils/type";
import { colorNameToHex } from "~/utils/themeUtils";
import { useAdminContext } from "~/components/admin/context/adminProvider";

interface Props {
  dbKey: string;
  targetLabel: string;
  onClick: () => void;
  isOpen: boolean;
}

export default function ColorSwatch({
  dbKey,
  targetLabel,
  onClick,
  isOpen,
}: Props) {
  const { workTheme, presetColors } = useAdminContext();
  const color: string = workTheme[dbKey as keyof OnlyString<Theme>];

  return (
    <div className={s.colorWrapper}>
      <button
        className={
          isOpen
            ? `${s.swatch} ${s.open}`
            : !color.startsWith("#")
              ? `${s.swatch} ${s.isPresetColor}`
              : s.swatch
        }
        style={{
          backgroundColor: colorNameToHex(color, presetColors),
        }}
        onClick={onClick}
        title={color}
      />
      <p className={s.colorLabel}>{targetLabel}</p>
    </div>
  );
}
