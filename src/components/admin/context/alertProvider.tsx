import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./alert.module.css";
import ErrorIcon from "~/components/icons/errorIcon";
import CheckIcon from "~/components/icons/checkIcon";

export type AlertContextType = (
  message: string,
  isError: boolean,
  time?: number,
) => void;

const AlertContext = createContext<AlertContextType>(() => {});

const errorStyles = {
  backgroundColor: "#f3d0d4",
};

const validStyles = {
  backgroundColor: "#c6eec4",
};

interface Props {
  children: ReactNode;
}

export function AlertProvider({ children }: Props) {
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [time, setTime] = useState(2000);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (message !== "") dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [message]);

  useEffect(() => {
    setTimeout(() => {
      dialogRef.current?.close();
    }, time);
  });

  const alert = (message: string, isError: boolean, time: number = 2000) => {
    setMessage(message);
    setIsError(isError);
    setTime(time);
  };

  return (
    <AlertContext.Provider value={alert}>
      <dialog
        ref={dialogRef}
        onClose={() => setMessage("")}
        className={s.dialog}
        onClick={() => dialogRef.current?.close()}
      >
        {message !== "" && (
          <div
            className={s.alertBox}
            style={isError ? errorStyles : validStyles}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={isError ? { color: "#fceaeb" } : { color: "#eafcea" }}>
              {isError ? <ErrorIcon /> : <CheckIcon />}
            </div>
            <div className={s.message}>{message}</div>
          </div>
        )}
      </dialog>
      {children}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  return useContext(AlertContext);
}
