/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 */
import { LegalPage } from "@/components/LegalPage";
import { legalMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">) {
  return legalMetadata("en", (await params).slug);
}

export default async function Page({ params }: PageProps<"/legal/[slug]">) {
  return <LegalPage locale="en" slug={(await params).slug} />;
}
