export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <h1>This is about layout</h1>
      {children}
    </div>
  );
}
