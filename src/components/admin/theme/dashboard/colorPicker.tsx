import { useEffect, useState } from "react";
import s from "~/components/admin/theme/adminTheme.module.css";
import { HexColorInput, HexColorPicker } from "react-colorful";

import { colorNameToHex } from "~/utils/themeUtils";
import { useAdminContext } from "~/components/admin/context/adminProvider";

interface Props {
  color: string; // Hex or presetColor name
  presetColorsRecord: Record<string, string>;
  onColorChange: (color: string) => void;
  onCreatePresetColor: (nameColor: string, hexColor: string) => void;
  onValidate: () => void;
  onCancel: () => void;
}

export default function ColorPicker({
  color,
  presetColorsRecord,
  onColorChange,
  onCreatePresetColor,
  onValidate,
  onCancel,
}: Props) {
  const { presetColors } = useAdminContext();
  const hexColor = colorNameToHex(color, presetColorsRecord);
  const [name, setName] = useState<string>("");

  useEffect(() => {
    if (!color.startsWith("#")) setName(color);
  }, [color]);

  const handleNewColor = (color: string) => {
    setName("");
    onColorChange(color);
  };

  const handleSelectPresetColor = (name: string) => {
    onColorChange(name);
  };

  return (
    <div className={s.colorPicker}>
      <HexColorPicker
        color={hexColor}
        onChange={handleNewColor}
        style={{ width: "300px", margin: "0 auto 1em" }}
      />
      <div className={s.halfWidth} style={{ backgroundColor: hexColor }}></div>
      <HexColorInput
        color={hexColor}
        onChange={handleNewColor}
        prefixed={true}
        className={s.halfWidth}
      />
      <br />
      <input
        className={s.halfWidth}
        placeholder="Nom de la couleur"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button
        onClick={() => onCreatePresetColor(name, hexColor)}
        className={`${s.halfWidth} adminButton`}
        disabled={name === "" || name === color}
      >
        Mémoriser la couleur
      </button>
      <div className={s.pickerPresetColor}>
        {presetColors.map((p) => (
          <div key={p.id} className={s.presetColorContainer}>
            <button
              className={
                p.name === color ? `${s.swatch} ${s.isPresetColor}` : s.swatch
              }
              style={{
                background: p.color,
              }}
              onClick={() => handleSelectPresetColor(p.name)}
            />
            <p>{p.name}</p>
          </div>
        ))}
      </div>
      <button
        onClick={onValidate}
        className={`adminButton`}
        style={{ marginRight: "1.5em" }}
      >
        OK
      </button>
      <button onClick={onCancel} className={`adminButton`}>
        Annuler
      </button>
    </div>
  );
}
