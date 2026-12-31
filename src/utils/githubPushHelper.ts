export interface GithubPushStep {
  id: string;
  title: string;
  description: string;
  command: string;
}

export function sanitizeRepoSlug(raw: string): string {
  const trimmed = raw.trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return trimmed || 'my-m3-app';
}

export function buildGithubApkPushSteps(input: {
  appName: string;
  packageName: string;
  repoName: string;
  branch?: string;
}): GithubPushStep[] {
  const repo = sanitizeRepoSlug(input.repoName || input.appName);
  const branch = (input.branch ?? 'main').trim() || 'main';
  const pkg = input.packageName.trim() || 'com.studio.m3.app';

  return [
    {
      id: 'unzip',
      title: '1. Unzip & Enter Project',
      description: `Extract the downloaded Production ZIP for ${pkg} and move into the folder.`,
      command: `mkdir -p ~/${repo} && unzip -o ~/Downloads/*production*.zip -d ~/${repo} && cd ~/${repo}`,
    },
    {
      id: 'git-init',
      title: '2. Initialize Git & First Commit',
      description: 'Create the local repository and commit the generated Compose + Gradle files.',
      command: `git init -b ${branch} && git add . && git commit -m "Initial ${input.appName.trim() || 'M3'} app (${pkg})"`,
    },
    {
      id: 'gh-create',
      title: '3. Create GitHub Repo & Push',
      description: 'Creates a private repo on your GitHub account and triggers the APK build workflow.',
      command: `gh repo create ${repo} --private --source=. --remote=origin --push`,
    },
    {
      id: 'gh-watch',
      title: '4. Watch the Cloud APK Build',
      description: 'Follow the GitHub Actions run until it completes with a green check.',
      command: `gh run list -L 2 && gh run watch`,
    },
    {
      id: 'gh-download',
      title: '5. Download the Debug APK',
      description: 'Pull the compiled APK artifact straight into your Downloads folder.',
      command: `gh run download --name app-debug-apk -D ~/Downloads/${repo}-apk && ls -lh ~/Downloads/${repo}-apk`,
    },
  ];
}
