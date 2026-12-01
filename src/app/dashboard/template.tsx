/**
 * Re-created on every dashboard page change, so each page fades in.
 * Only opacity is animated: moving it would break the sticky preview.
 */
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <div className="duration-500 animate-in fade-in">{children}</div>;
}
