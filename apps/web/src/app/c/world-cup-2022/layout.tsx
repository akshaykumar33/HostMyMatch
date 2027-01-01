import { PageTheme } from "@/components/page-theme";

/** The World Cup replay always wears Stadium. */
export default function WorldCupLayout({ children }: LayoutProps<"/c/world-cup-2022">) {
  return <div data-theme="stadium"><PageTheme theme="stadium" />{children}</div>;
}
