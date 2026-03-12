import client from "lib/utils/client";
import { StoryConfig } from "./config";
import { useMutation } from "@tanstack/react-query";


export async function notInterestStory(post_id: string) {
    const res = await client.post(`${StoryConfig.notInterestStory}/${post_id}`, null);
    return res.data;
}

export function useNotInterestedPost() {
    return useMutation({
        mutationFn: (storyId: string) => notInterestStory(storyId),
        onError: (error: any) => {
            console.error('Failed to mark not interested:', error);
            return { success: false, message: 'Action failed' };
        }
    });
}

// Turn ON Story Notifications
export async function turnOnStoryNotifications(user_id: string) {
  const payload = {
    user_id,
    notification_type: "stories",
    enabled: true,
  };
  console.log("turn on notification payload:", payload);

  const res = await client.post(`${StoryConfig.turnOnStoryNotifications}`, payload);
  return res.data;
}

export function useTurnOnStoryNotifications() {
  return useMutation({
    mutationFn: (userId: string) => turnOnStoryNotifications(userId),
    onError: (error: any) => {
      console.error("Failed to turn on story notifications:", error);
    },
  });
}


// Turn OFF Story Notifications
export async function turnOffStoryNotifications(user_id: string) {
  const payload = {
    user_id,
    notification_type: "stories",
    enabled: false,
  };

  const res = await client.post(`${StoryConfig.turnOnStoryNotifications}`, payload);
  return res.data;
}

export function useTurnOffStoryNotifications() {
  return useMutation({
    mutationFn: (userId: string) => turnOffStoryNotifications(userId),
    onError: (error: any) => {
      console.error("Failed to turn off story notifications:", error);
    },
  });
}
