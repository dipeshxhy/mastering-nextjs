export default function AdminLayout({
  children,
  analytics,
  teams,
}: {
  children: React.ReactNode;
  analytics: React.ReactNode;
  teams: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 min-h-screen">
      <div className="overflow-auto bg-green-600">{children}</div>
      <div className="flex flex-col ">
        {analytics}
        {teams}
      </div>
    </div>
  );
}
