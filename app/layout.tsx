import "./globals.css";
export const metadata = { title: "shrcode", description: "Share code in real time" };
const applyTheme = `try{var t=localStorage.getItem("theme");if(t&&t!=="system")document.documentElement.dataset.theme=t}catch(e){}`;
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: applyTheme }} /></head>
      <body>{children}</body>
    </html>
  );
}
