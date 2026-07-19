import "./globals.css";

export const metadata = {
  title: "Client Intelligence Platform",
  description: "GenAI-powered client intelligence extraction from coaching conversations with evidence grounding and human-in-the-loop review.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-[#0f1117] text-[#e4e7ec] antialiased">
        {children}
      </body>
    </html>
  );
}
