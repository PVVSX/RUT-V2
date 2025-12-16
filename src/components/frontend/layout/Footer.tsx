import { Link } from "react-router-dom";
import { Instagram, Facebook, Youtube } from "lucide-react";

const footerLinks = {
  main: [
    { label: "HOME", path: "/" },
    { label: "WORKS", path: "/works" },
    { label: "NEWS", path: "/news" },
  ],
  secondary: [
    { label: "ABOUT", path: "/about" },
    { label: "CONTACT", path: "/contact" },
  ],
};

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-footer text-footer-foreground">
      <div className="container mx-auto px-6 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8">
          {/* Logo & Copyright */}
          <div className="space-y-6">
            <Link to="/">
              <h2 className="font-serif text-4xl md:text-5xl font-medium italic tracking-tight">
                Photographer
              </h2>
            </Link>
            <div className="space-y-2 text-sm opacity-80">
              <p>All Images and Original Text</p>
              <p>© {currentYear} Photographer</p>
            </div>
            <div className="flex items-center space-x-4 pt-4">
              <a
                href="#"
                className="opacity-80 hover:opacity-100 transition-opacity"
                aria-label="Instagram"
              >
                <Instagram size={20} />
              </a>
              <a
                href="#"
                className="opacity-80 hover:opacity-100 transition-opacity"
                aria-label="Facebook"
              >
                <Facebook size={20} />
              </a>
              <a
                href="#"
                className="opacity-80 hover:opacity-100 transition-opacity"
                aria-label="Youtube"
              >
                <Youtube size={20} />
              </a>
            </div>
          </div>

          {/* Links */}
          <div className="flex flex-col md:flex-row lg:col-span-2 lg:justify-end gap-8 md:gap-16 lg:gap-24">
            <nav className="space-y-3">
              {footerLinks.main.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="block text-sm tracking-wider hover:underline underline-offset-4 transition-all"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <nav className="space-y-3">
              {footerLinks.secondary.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="block text-sm tracking-wider hover:underline underline-offset-4 transition-all"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
};
