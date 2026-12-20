import { useFormStatus } from "react-dom";

interface Props {
  onCancel: () => void;
  disabled: boolean;
  alwaysCancelable?: boolean;
}

export default function FormButtons({
  onCancel,
  disabled,
  alwaysCancelable,
}: Props) {
  const { pending } = useFormStatus();

  return (
    <>
      {pending && (
        <img
          src="/assets/loading.gif"
          alt=""
          width={50}
          height={50}
          style={{ display: "block", margin: "0 auto 20px" }}
        />
      )}
      <button
        className="adminButton"
        type="submit"
        disabled={pending || disabled}
        style={{
          outline:
            pending || disabled
              ? undefined
              : "3px solid var(--color-main-light)",
        }}
      >
        {pending ? "Traitement..." : "Enregistrer"}
      </button>
      <button
        onClick={() => onCancel()}
        className="adminButton"
        disabled={alwaysCancelable ? false : pending || disabled}
      >
        Annuler
      </button>
    </>
  );
}
