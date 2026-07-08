import { z } from "zod";

export const registerDeviceSchema = z.object({
  deviceId: z.string().trim().min(1, "deviceId is required.").max(300),
  fcmToken: z.string().trim().min(1, "fcmToken is required.").max(4096),
  platform: z.enum(["ios", "android"]),
  appVersion: z.string().trim().min(1, "appVersion is required.").max(50),
  deviceName: z.string().trim().max(200).optional(),
});

export type RegisterDevicePayload = z.infer<typeof registerDeviceSchema>;

export const unregisterDeviceSchema = z.object({
  deviceId: z.string().trim().min(1, "deviceId is required.").max(300),
});

export type UnregisterDevicePayload = z.infer<typeof unregisterDeviceSchema>;
