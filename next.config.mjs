import analyzer from "@next/bundle-analyzer";
export default analyzer({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
  analyzerMode: "json",
})({
  devIndicators: false,
  poweredByHeader: false,
  images: {
    deviceSizes: [480, 576, 640, 750, 828, 960, 1080, 1200, 1440, 1920],
    qualities: [68, 75],
    formats: ["image/webp"],
  },
});
