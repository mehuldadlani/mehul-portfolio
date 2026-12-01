import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // album art in the "Right now" panel; only requested when Last.fm is connected
    remotePatterns: [{ protocol: "https", hostname: "lastfm.freetls.fastly.net", pathname: "/i/u/**" }],
  },
};

export default nextConfig;
