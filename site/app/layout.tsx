import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { GeistSerifRegular } from "geist/font/serif/regular";
import "./story.css";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import { Analytics } from "@vercel/analytics/next";
const dmSans = DM_Sans({
  variable: "--font-portfolio-sans",
  subsets: ["latin"],
  // Variable weight: the loader animates the surname from 100 to 400.
});

export const metadata: Metadata = {
  title: "Shreyas Kambhampati",
  description:
    "Computer Science & AI student at Northeastern University. Building systems in ML, cloud infrastructure, and XR.",
  metadataBase: new URL("https://shreyasvk.com"),
  openGraph: {
    title: "Shreyas Kambhampati",
    description: "CS · AI · Cloud · XR — portfolio of Shreyas Kambhampati.",
    url: "https://shreyasvk.com",
    siteName: "Shreyas Kambhampati",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shreyas Kambhampati",
    description: "CS · AI · Cloud · XR — portfolio of Shreyas Kambhampati.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${dmSans.variable} ${GeistSerifRegular.variable}`}
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('svk-theme');document.documentElement.dataset.theme=t==='light'||t==='dark'||t==='sapphire'?t:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.classList.toggle('dark',document.documentElement.dataset.theme!=='light')}catch(e){}try{var r=document.documentElement;if(matchMedia('(min-width: 760px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)').matches){r.classList.add('staged');var h=location.hash;if(/^#(about|experience|projects|skills|contact)$/.test(h)){window.__svkDeep=h;history.replaceState(history.state,'',location.pathname+location.search)}else if(sessionStorage.getItem('svk-intro-seen')!=='1')r.classList.add('booting')}}catch(e){}})()`,
          }}
        />
        <DirectionProvider locale="en-US">{children}</DirectionProvider>
        <Analytics />
      </body>
    </html>
  );
}
