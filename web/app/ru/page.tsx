import { Landing } from "@/components/Landing";
import { homeMetadata } from "@/lib/metadata";

export const generateMetadata = () => homeMetadata("ru");

export default function Page() {
  return <Landing locale="ru" />;
}
