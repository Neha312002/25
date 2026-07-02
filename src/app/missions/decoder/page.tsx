"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LegacyDecoderRoute() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/missions/excuse");
  }, [router]);

  return null;
}
