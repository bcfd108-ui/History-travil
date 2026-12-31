import { Crumbs, ThemeLinks } from "@/components/Browse";
export const metadata = {
  description: "Browse On Old Ground research by historical theme, from military ground and battlefields to the weird and curious.",
  title: "Themes — On Old Ground",
  alternates: { canonical: "/themes" },
};
export default function Themes() {
  return (
    <>
      <Crumbs items={[{ name: "Home", href: "/" }, { name: "Themes" }]} />
      <h1>Themes</h1>
      <ThemeLinks />
    </>
  );
}
