import { getCloudflareContext } from "@opennextjs/cloudflare";

export const getEnv = async () => (await getCloudflareContext({ async: true })).env;

export const isLocal = (siteUrl: string) => {
  try {
    return ["localhost", "127.0.0.1"].includes(new URL(siteUrl).hostname);
  } catch {
    return false;
  }
};
