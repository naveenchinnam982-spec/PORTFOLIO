import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_METADATA, SITE_URL } from "@/data/content";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B0A0E",
};

export const metadata: Metadata = {
  title: SITE_METADATA.title,
  description: SITE_METADATA.description,
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Naveen Chinnam",
    "Chinnam Naveen",
    "CH Naveen",
    "Naveen Chinnam Portfolio",
    "Naveen Chinnam Ongole",
    "Naveen Chinnam QIS",
    "AI & Data Science Student",
    "Software Developer Andhra Pradesh",
    "Android Developer Kotlin",
    "Next.js Developer",
    "Computer Vision Python",
  ],
  authors: [{ name: "Naveen Chinnam", url: SITE_URL }],
  creator: "Naveen Chinnam",
  publisher: "Naveen Chinnam",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: SITE_METADATA.title,
    description: SITE_METADATA.description,
    url: SITE_URL,
    siteName: "Naveen Chinnam",
    locale: "en_IN",
    type: "profile",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Naveen Chinnam — AI & Data Science Student & Software Developer",
      },
      {
        url: "/naveen_v2.png",
        alt: "Portrait of Naveen Chinnam",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_METADATA.title,
    description: SITE_METADATA.description,
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/icon.svg",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Naveen Chinnam",
      alternateName: ["Chinnam Naveen", "CH. Naveen"],
      url: SITE_URL,
      image: [
        `${SITE_URL}/naveen_v2.png`,
        `${SITE_URL}/og-image.png`,
      ],
      jobTitle: "AI & Data Science Student & Software Developer",
      description:
        "Artificial Intelligence and Data Science student at QIS College of Engineering and Technology, Ongole, building web apps, Android apps, computer vision systems, and AI tools.",
      email: "mailto:naveenchinnam982@gmail.com",
      telephone: "+91-77805-06327",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ongole",
        addressRegion: "Andhra Pradesh",
        addressCountry: "IN",
      },
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: "QIS College of Engineering and Technology",
      },
      knowsAbout: [
        "Artificial Intelligence",
        "Data Science",
        "Python",
        "Java",
        "C",
        "Kotlin",
        "Jetpack Compose",
        "JavaScript",
        "TypeScript",
        "React",
        "Next.js",
        "PyTorch",
        "OpenCV",
        "YOLOv8",
        "Computer Vision",
        "Machine Learning",
        "Android Development",
      ],
      sameAs: [
        "https://github.com/naveenchinnam982-spec",
        "https://www.linkedin.com/in/chinnam-naveen-6b6813425",
        "https://www.instagram.com/Missyouyour6/",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Naveen Chinnam Portfolio",
      description: SITE_METADATA.description,
      author: {
        "@id": `${SITE_URL}/#person`,
      },
      inLanguage: "en-IN",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Patrick+Hand&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="canvas-bg min-h-screen overflow-x-hidden bg-canvas text-cream antialiased">
        {children}
      </body>
    </html>
  );
}
