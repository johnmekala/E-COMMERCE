import { createServerFn } from "@tanstack/react-start";
import crypto from "crypto";

export const uploadImageToServer = createServerFn(
  "POST",
  async (base64Data: string) => {
    const apiSecret = process.env.CLOUDINARY_API_SECRET || "-fEzycIUNyaOovq5P_UWcvjzEoA";
    const apiKey = process.env.VITE_CLOUDINARY_API_KEY || "537783876452482";
    const cloudName = process.env.VITE_CLOUDINARY_CLOUD_NAME || "eodavlmq";

    if (!apiSecret || !apiKey || !cloudName) {
      throw new Error("Cloudinary credentials are not configured on the server");
    }

    try {
      const timestamp = Math.round(new Date().getTime() / 1000);
      const paramString = `timestamp=${timestamp}${apiSecret}`;
      const signature = crypto
        .createHash("sha1")
        .update(paramString)
        .digest("hex");

      const formData = new URLSearchParams();
      formData.append("file", base64Data);
      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp.toString());
      formData.append("signature", signature);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: formData.toString(),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Cloudinary upload failed: ${errorText}`);
      }

      const data = await response.json();
      return {
        secure_url: data.secure_url as string,
        public_id: data.public_id as string,
      };
    } catch (error: any) {
      console.error("Cloudinary server-side upload error:", error);
      throw new Error(error?.message || "Internal server error during upload");
    }
  }
);
