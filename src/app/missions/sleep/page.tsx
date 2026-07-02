"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LegacySleepRoute() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/missions/ride");
  }, [router]);

  return null;
}
