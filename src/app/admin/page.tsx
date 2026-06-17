import { redirect } from "next/navigation";

type AdminRedirectProps = {
  searchParams: Promise<{
    error?: string;
    saved?: string;
  }>;
};

export default async function AdminRedirect({ searchParams }: AdminRedirectProps) {
  const params = await searchParams;
  const query = new URLSearchParams();

  if (params.saved) {
    query.set("saved", params.saved);
  }

  if (params.error) {
    query.set("error", params.error);
  }

  redirect(`/dashboard/admin${query.size ? `?${query.toString()}` : ""}`);
}
