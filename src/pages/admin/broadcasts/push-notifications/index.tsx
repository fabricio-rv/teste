import { AxiosAdapter } from "@/infra/http/axios";
import { PushNotificationsView } from "./view";
import { usePushNotificationsViewmodel } from "./viewmodel";

export function PushNotificationsPage() {
  const httpClient = new AxiosAdapter();

  const methods = usePushNotificationsViewmodel({
    httpClient,
  });

  return <PushNotificationsView {...methods} />;
}
