import { notFound, redirect } from "next/navigation";
import Editor from "@/components/Editor";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(slug)) notFound();
  if (slug !== slug.toLowerCase()) redirect(`/${slug.toLowerCase()}`);
  return <Editor key={slug} slug={slug} />;
}
