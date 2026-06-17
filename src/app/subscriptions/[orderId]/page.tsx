import { redirect } from "next/navigation";

type SubscriptionDetailRedirectProps = {
  params: Promise<{
    orderId: string;
  }>;
  searchParams: Promise<{
    error?: string;
    retry?: string;
    sync?: string;
  }>;
};

export default async function SubscriptionDetailRedirect({
  params,
  searchParams,
}: SubscriptionDetailRedirectProps) {
  const [{ orderId }, queryParams] = await Promise.all([params, searchParams]);
  const query = new URLSearchParams();

  if (queryParams.error) {
    query.set("error", queryParams.error);
  }

  if (queryParams.retry) {
    query.set("retry", queryParams.retry);
  }

  if (queryParams.sync) {
    query.set("sync", queryParams.sync);
  }

  redirect(`/dashboard/subscriptions/${orderId}${query.size ? `?${query.toString()}` : ""}`);
}
