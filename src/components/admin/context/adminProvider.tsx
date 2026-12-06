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
import { isModifiedTheme } from "~/utils/themeUtils";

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
  const workThemeRef = useRef<Theme>(structuredClone(workTheme));

  useEffect(() => {
    if (defaultWorkTheme.id !== workThemeRef.current?.id) {
      const updatedTheme = themes.find((t) => t.id === workThemeRef.current.id);
      if (updatedTheme) {
        workThemeRef.current = structuredClone(updatedTheme);
        setWorkTheme(updatedTheme);
        return;
      }
    }
    workThemeRef.current = structuredClone(defaultWorkTheme);
    setWorkTheme(defaultWorkTheme);
  }, [defaultWorkTheme]);

  const hasUnsavedChanges = useMemo(() => {
    if (workThemeRef.current.id !== workTheme.id) {
      workThemeRef.current = structuredClone(workTheme);
      return false;
    }
    return isModifiedTheme(workThemeRef.current, workTheme);
  }, [workTheme]);

  const cancelChanges = () => {
    setWorkTheme(workThemeRef.current);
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
