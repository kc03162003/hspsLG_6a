import type { NextConfig } from 'next';

const onGitHubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  ...(onGitHubPages
    ? { basePath: '/hspsLG_6a', assetPrefix: '/hspsLG_6a' }
    : {}),
};

export default nextConfig;
