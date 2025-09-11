import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: "estimator" | "reviewer" | "ops" | "admin";
  is_active: boolean;
  created_at: string;
}

export const useCurrentUser = () => {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const data = await api.auth.me();
        if (isMounted) setUser(data);
      } catch (e: any) {
        if (isMounted) setError(e?.message || "Failed to load user");
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  return { user, loading, error };
};


