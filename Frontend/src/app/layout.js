import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export const metadata = {
  title: "Rydr — Fleet booking, clearly under control",
  description:
    "Book rides, follow every status update, and manage fleet operations in one calm, reliable platform.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
