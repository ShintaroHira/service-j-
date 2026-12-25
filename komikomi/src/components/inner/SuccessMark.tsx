import styles from "./SuccessMark.module.css";

/** "Sent": a tick that draws itself in a pale disc. */
export function SuccessMark() {
  return (
    <span className={`${styles.disc} m-pop`} aria-hidden="true">
      <svg className="m-draw" viewBox="0 0 40 40" focusable="false">
        <path d="M10.5 20.8L17.4 27.4L30 13.6" pathLength="1" />
      </svg>
    </span>
  );
}
