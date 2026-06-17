import { redirect } from "next/navigation";

type PlansRedirectProps = {
  searchParams: Promise<{
    checkout?: string;
    error?: string;
  }>;
};

export default async function PlansRedirect({ searchParams }: PlansRedirectProps) {
  const params = await searchParams;
  const query = new URLSearchParams();

  if (params.checkout) {
    query.set("checkout", params.checkout);
  }

  if (params.error) {
    query.set("error", params.error);
  }

  redirect(`/dashboard/plans${query.size ? `?${query.toString()}` : ""}`);
}
