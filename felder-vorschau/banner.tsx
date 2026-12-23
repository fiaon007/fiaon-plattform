// Der Banner im Zusammenhang: oben und unten Fotos der heutigen Startseite, dazwischen der echte, bedienbare Banner.
import Banner from "@/components/felder/Banner";
import "./banner.css";
export default function BannerVorschau() {
  const Foto = ({ k, alt }: { k: 1 | 2; alt: string }) => <picture className="bv-foto"><source media="(max-width:700px)" srcSet={`./b/heute-handy-${k}.webp`} /><img src={`./b/heute-pc-${k}.webp`} alt={alt} /></picture>;
  return <main className="bv"><Foto k={1} alt="Foto der heutigen Startseite: Bühne „Von hier aus. Ihre Firma in den USA.“" /><Banner /><Foto k={2} alt="Foto der heutigen Startseite: Abschnitt „Ihre US-LLC: ein Mandat, acht Bereiche“" /></main>;
}
