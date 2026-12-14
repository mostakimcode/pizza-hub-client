import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ToastProvider from "./components/ToastProvider";

export const metadata = {
  title: "PizzaHub | A better way to find your next pizza",
  description: "Discover neighborhood pizza kitchens, order your favourites, and follow every order with PizzaHub.",
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[#fffaf4] text-[#2b211d] antialiased">
        <ToastProvider />
        <Navbar />
        <main className="min-h-[65vh]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
