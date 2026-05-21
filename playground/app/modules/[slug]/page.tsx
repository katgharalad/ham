import { notFound } from "next/navigation";
import { modules, modulesBySlug } from "@/lib/content";
import { ModuleView } from "@/components/ModuleView";

export function generateStaticParams() {
  return modules.map(m => ({ slug: m.slug }));
}

export default async function ModulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = modulesBySlug[slug];
  if (!m) notFound();
  return <ModuleView module={m} />;
}
