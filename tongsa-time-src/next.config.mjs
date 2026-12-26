/** @type {import('next').NextConfig} */
// GitHub Pages 배포 시 워크플로가 NEXT_PUBLIC_BASE_PATH=/tongsa-time 을 넘긴다.
// 값이 없으면(로컬 dev, 루트 배포) basePath 없이 그대로 동작한다.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
