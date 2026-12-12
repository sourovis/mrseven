
interface NotificationProps {
  message: string;
  title?: string;
  variant?: "info" | "success" | "warning" | "error";
}

export function Notification({
  message,
  title = "SYSTEM",
  variant = "info",
}: NotificationProps) {
  if (!message) return null;

  return (
    <div
      className={`system-message notification notification-${variant}`}
      role="status"
      aria-live="polite"
    >
      <span>✧ {title}</span>
      <p>{message}</p>
    </div>
  );
}
