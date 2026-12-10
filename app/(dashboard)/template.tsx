export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="route-veil" aria-hidden="true" />
      <div className="route-enter flex min-h-0 flex-1 flex-col">{children}</div>
    </>
  );
}
