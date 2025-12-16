import { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

interface LayoutProps {
  children: ReactNode;
  headerVariant?: "default" | "transparent";
}

export const Layout = ({ children, headerVariant = "default" }: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header variant={headerVariant} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};
