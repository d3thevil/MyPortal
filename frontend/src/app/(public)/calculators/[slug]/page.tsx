import { notFound } from "next/navigation";
import { tools } from "../registry";
import Hub from "../Hub";
type Props = { params: Promise<{ slug: string }> };
async function find({ params }: Props) {
  const { slug } = await params;
  return tools.find((t) => t.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const t = await find(props);
  return {
    title: `${t.name} ${t.units ? "Converter" : "Calculator"} | MyPortal`,
    description: t.formula,
  };
}
export default async function Page(props: Props) {
  const t = await find(props);
  return <Hub key={t.slug} slug={t.slug} />;
}
