// Real client for the local api-server, talking to /api/* (proxied by Vite
// in dev). No Orval codegen here since there's no OpenAPI spec in this
// checkout yet — these are hand-written but match that shape.
import { useMutation, useQuery, type UseMutationResult, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";

export type Scene = {
  id: string;
  name: string;
  tagline: string;
  description: string;
};

export type Generation = {
  id: string;
  sceneId: string;
  sceneName: string;
  photoUrl: string | null;
  photoStatus: "pending" | "ready" | "failed";
  videoUrl: string | null;
  videoStatus: "idle" | "pending" | "ready" | "failed";
};

export type BoothStats = {
  totalCreations: number;
  videosCreated: number;
};

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request to ${path} failed with status ${res.status}`);
  }
  return res.json();
}

export function useListScenes(): UseQueryResult<Scene[]> {
  return useQuery({
    queryKey: ["scenes", "list"],
    queryFn: () => apiFetch<Scene[]>("/scenes"),
  });
}

export function useListGenerations(
  params?: { limit?: number },
  options?: { query?: Partial<UseQueryOptions<Generation[]>> },
): UseQueryResult<Generation[]> {
  return useQuery({
    queryKey: ["generations", "list", params],
    queryFn: () => apiFetch<Generation[]>(`/generations?limit=${params?.limit ?? 20}`),
    ...options?.query,
  });
}

export function useGetBoothStats(
  options?: { query?: Partial<UseQueryOptions<BoothStats>> },
): UseQueryResult<BoothStats> {
  return useQuery({
    queryKey: ["booth-stats"],
    queryFn: () => apiFetch<BoothStats>("/booth/stats"),
    ...options?.query,
  });
}

export function useGetGeneration(
  id: string,
  options?: { query?: Partial<UseQueryOptions<Generation>> },
): UseQueryResult<Generation> {
  return useQuery({
    queryKey: ["generations", id],
    queryFn: () => apiFetch<Generation>(`/generations/${id}`),
    enabled: !!id,
    ...options?.query,
  });
}

export function useCreateGeneration(): UseMutationResult<
  Generation,
  Error,
  { data: { sceneId: string; photoBase64: string } }
> {
  return useMutation({
    mutationFn: ({ data }) =>
      apiFetch<Generation>("/generations", { method: "POST", body: JSON.stringify(data) }),
  });
}

export function useStartVideo(): UseMutationResult<Generation, Error, { id: string }> {
  return useMutation({
    mutationFn: ({ id }) => apiFetch<Generation>(`/generations/${id}/video`, { method: "POST" }),
  });
}

export function getGetGenerationQueryKey(id: string) {
  return ["generations", id];
}

export function getListGenerationsQueryKey(params?: { limit?: number }) {
  return ["generations", "list", params];
}

export function getGetBoothStatsQueryKey() {
  return ["booth-stats"];
}
