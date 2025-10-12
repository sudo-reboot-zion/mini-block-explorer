import Activity from '@/components/Activity';

export default function Page({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  return <Activity params={params} />;
}