// App Router remounts the content while the scene in the root layout persists.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-transition">{children}</div>;
}
