import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  const socialImage = `${protocol}://${host}/og-semantic.png`;

  return {
    title: "OpenShift Field Atlas — Dossier de consultoría 4.20+",
    description:
      "Atlas interactivo y auditado para dominar arquitectura, discovery, migración, VMware, Ceph, Quay, Loki, Dynatrace, GitOps, EDA y operación enterprise de OpenShift 4.20+.",
    keywords: [
      "OpenShift 4.20",
      "OpenShift consulting",
      "VMware migration",
      "Ceph",
      "OpenShift Data Foundation",
      "Red Hat Quay",
      "LokiStack",
      "Dynatrace",
      "Event-Driven Ansible",
      "Production Readiness Review",
    ],
    applicationName: "OpenShift Field Atlas",
    openGraph: {
      title: "OpenShift Field Atlas",
      description:
        "Arquitectura · Migración · Operación. Un dossier de estudio y decisión para consultoría enterprise.",
      type: "website",
      locale: "es_AR",
      images: [
        {
          url: socialImage,
          width: 1731,
          height: 909,
          alt: "OpenShift Field Atlas — Arquitectura, Migración y Operación",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "OpenShift Field Atlas",
      description:
        "Arquitectura, migración y operación enterprise de OpenShift 4.20+.",
      images: [socialImage],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
