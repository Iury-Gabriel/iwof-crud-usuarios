import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Evita o aviso de "multiple lockfiles" quando a pasta está dentro de outro projeto.
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
