import { useQuery } from "@tanstack/react-query";
import { getAppVersion } from ".";

export function useAppVersion(platform: "android" | "ios") {
  return useQuery({
    queryKey: ["app-version", platform],
    queryFn: () => getAppVersion(platform),
  });
}
