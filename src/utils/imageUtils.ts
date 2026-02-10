/**
 * Optimizes a Cloudinary URL by injecting transformation parameters.
 * OLX-Grade Optimization: Automatic Format (WebP), Automatic Quality, and Responsive Resizing.
 */
export const getOptimizedImage = (
  url: string | null | undefined, 
  preset: 'thumb' | 'detail' | 'hq' = 'thumb'
): string => {
  if (!url) return '';
  if (!url.includes('cloudinary.com')) return url;
  
  // Transformation presets
  // f_auto: best format (WebP/AVIF)
  // q_auto: best quality/compression ratio
  // c_fill: crop to fill aspect ratio
  // g_auto: gravity auto (focus on subject)
  const presets = {
    thumb: 'w_400,h_400,c_fill,g_auto,f_auto,q_auto:eco',
    detail: 'w_1000,c_limit,f_auto,q_auto:good',
    hq: 'f_auto,q_auto:best'
  };

  const transformation = `upload/${presets[preset]}/`;
  return url.replace('upload/', transformation);
};
