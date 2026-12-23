/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 */
import { LegalPage } from "@/components/LegalPage";
import { legalMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/ru/legal/[slug]">) {
  return legalMetadata("ru", (await params).slug);
}

export default async function Page({ params }: PageProps<"/ru/legal/[slug]">) {
  return <LegalPage locale="ru" slug={(await params).slug} />;
}
