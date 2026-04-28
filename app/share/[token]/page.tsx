import { Metadata } from "next";
import { ConvexClientProvider } from "../../ConvexClientProvider";
import SharePageClient from "./SharePageClient";

interface SharePageProps {
  params: Promise<{ token: string }>;
}

export async function generateMetadata({ params }: SharePageProps): Promise<Metadata> {
  const { token } = await params;
  return {
    title: "Shared Artifact — Genesis Platform",
    description: "View a shared artifact from the Genesis AI-Powered Product Discovery Platform",
    openGraph: {
      title: "Genesis Platform — Shared Artifact",
      description: "AI-generated product strategy artifact shared via Genesis Platform",
      type: "website",
      siteName: "Genesis Platform",
    },
    twitter: {
      card: "summary_large_image",
      title: "Genesis Platform — Shared Artifact",
      description: "AI-generated product strategy artifact shared via Genesis Platform",
    },
  };
}

export default async function SharePageClientWrapper({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <SharePageClient token={token} />;
}

