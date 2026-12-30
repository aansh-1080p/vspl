import PageLink, { type Destination } from "./PageLink";
import styles from "./actionButton.module.css";

type Props = { children: string } & (
  | { href: Destination; onClick?: never; type?: never; disabled?: never }
  | { type: "button"; onClick: () => void; href?: never; disabled?: boolean }
  | { type: "submit"; onClick?: never; href?: never; disabled?: boolean }
);

export default function ActionButton({
  children,
  href,
  type,
  disabled,
  onClick,
}: Props) {
  const label = <span>{children}</span>;
  return type ? (
    <button
      disabled={disabled}
      onClick={onClick}
      type={type}
      className={styles.action}
    >
      {label}
    </button>
  ) : (
    <PageLink href={href} className={styles.action}>
      {label}
    </PageLink>
  );
}
