import { Navbar } from "@/components/Navbar";

/** Chrome du site public (accueil et pages vitrines) : navbar en haut. */
export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-full flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
    </div>
  );
}
