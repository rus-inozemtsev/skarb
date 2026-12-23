/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 */
import { LegalPage } from "@/components/LegalPage";
import { legalMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/be/legal/[slug]">) {
  return legalMetadata("be", (await params).slug);
}

export default async function Page({ params }: PageProps<"/be/legal/[slug]">) {
  return <LegalPage locale="be" slug={(await params).slug} />;
}
