import RootDocument from "@/components/RootDocument";

export default function SystemLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
