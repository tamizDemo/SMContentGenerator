import { getEnv, getFeatureFlags } from "@/lib/config";

export interface LinkedInPostPayload {
  text: string;
  mediaUrls?: string[];
}

const env = getEnv();
const featureFlags = getFeatureFlags();

export async function postToLinkedIn(
  payload: LinkedInPostPayload,
  accessToken: string | undefined = env.LINKEDIN_ACCESS_TOKEN
): Promise<{ remotePostId: string }> {
  if (!featureFlags.linkedinEnabled || !accessToken) {
    throw new Error(
      "LinkedIn access token missing. Configure LINKEDIN_ACCESS_TOKEN to enable auto-posting."
    );
  }

  // Placeholder for the real LinkedIn REST API request.
  console.info("Mock posting to LinkedIn", JSON.stringify(payload, null, 2));
  return { remotePostId: `mock-${Date.now()}` };
}
