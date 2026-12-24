import { Landing } from "@/components/Landing";
import { homeMetadata } from "@/lib/metadata";

export const generateMetadata = () => homeMetadata("en");

export default function Page() {
  return <Landing locale="en" />;
}
