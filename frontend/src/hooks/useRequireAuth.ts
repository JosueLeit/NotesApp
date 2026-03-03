"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMe } from "./useMe";

export function useRequireAuth() {
  const router = useRouter();
  const me = useMe();

  useEffect(() => {
    if (me.isError) router.replace("/login");
  }, [me.isError, router]);

  return me;
}
