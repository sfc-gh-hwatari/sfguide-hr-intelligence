// Sample build only (pageExtensions: ["sample.tsx"]): the one page of the static export.
// Every screen of the app is rendered inside it by src/sample/SampleApp.tsx.
import SampleApp from "@/sample/SampleApp";

export default function Page() {
  return <SampleApp />;
}
