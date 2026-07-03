import { Cloudinary } from "@cloudinary/url-gen";

const cloudName = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string) || "eodavlmq";

export const cld = new Cloudinary({
  cloud: {
    cloudName,
  },
});

/**
 * Helper to generate a fully qualified and optimized URL for a Cloudinary image
 * @param publicId The public ID of the asset in Cloudinary
 * @returns The absolute URL string
 */
export const getCloudinaryUrl = (publicId: string) => {
  if (!publicId) return "";
  // If it's already a full URL (like an external placeholder or local asset), return as is
  if (publicId.startsWith("http://") || publicId.startsWith("https://") || publicId.startsWith("/")) {
    return publicId;
  }
  return cld.image(publicId).toURL();
};
