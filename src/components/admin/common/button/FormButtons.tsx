import { useFormStatus } from "react-dom";

interface Props {
  onCancel: () => void;
  disabled?: boolean;
}

export default function FormButtons({ onCancel, disabled = false }: Props) {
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
            pending || disabled ? undefined : "2px solid var(--color-main)",
        }}
      >
        {pending ? "Traitement..." : "Enregistrer"}
      </button>
      <button
        onClick={() => onCancel()}
        className="adminButton"
        disabled={pending || disabled}
      >
        Annuler
      </button>
    </>
  );
}
