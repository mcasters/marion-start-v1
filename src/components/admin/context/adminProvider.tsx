import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { PresetColor, Theme } from "~/utils/type";
import { isModified } from "~/utils/themeUtils";

export interface AdminContextType {
  workTheme: Theme;
  setWorkTheme: React.Dispatch<React.SetStateAction<Theme>>;
  hasUnsavedChanges: boolean;
  cancelChanges: () => void;
  themes: Theme[];
  presetColors: PresetColor[];
}

const AdminContext = createContext<AdminContextType>({} as AdminContextType);

interface Props {
  defaultWorkTheme: Theme;
  themes: Theme[];
  presetColors: PresetColor[];
  children: ReactNode;
}

export function AdminProvider({
  defaultWorkTheme,
  themes,
  presetColors,
  children,
}: Props) {
  const [workTheme, setWorkTheme] = useState<Theme>(defaultWorkTheme);
  const savedWorkThemeRef = useRef<Theme>(structuredClone(workTheme));

  console.log("//// worktheme ", workTheme.id);
  console.log("//// savedworktheme ", savedWorkThemeRef.current.id);
  useEffect(() => {
    setWorkTheme(defaultWorkTheme);
    savedWorkThemeRef.current = structuredClone(defaultWorkTheme);
  }, [defaultWorkTheme]);

  const hasUnsavedChanges = useMemo(() => {
    console.log("//// useMemo ");
    if (savedWorkThemeRef.current.id !== workTheme.id) {
      savedWorkThemeRef.current = structuredClone(workTheme);
      return false;
    }
    return isModified(savedWorkThemeRef.current, workTheme);
  }, [workTheme]);

  /* const markAsSaved = () => {
    savedWorkThemeRef.current = structuredClone(workTheme);
    // Mise à jour de référence pour recalculer hasUnsavedChanges à false
    setWorkTheme((prev) => ({ ...prev }));
  };
*/
  const cancelChanges = () => {
    setWorkTheme(savedWorkThemeRef.current);
  };

  return (
    <AdminContext.Provider
      value={{
        workTheme,
        setWorkTheme,
        hasUnsavedChanges,
        cancelChanges,
        themes,
        presetColors,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdminContext() {
  return useContext(AdminContext);
}
