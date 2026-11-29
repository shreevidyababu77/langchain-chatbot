import "./globals.css";

export const metadata = {
  title: "Nova — AI Chatbot",
  description: "General-purpose AI chatbot built with Next.js, LangChain.js and Groq",
};
export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
