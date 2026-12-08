import { NextRequest, NextResponse } from "next/server";

const REPO_OWNER = "destimeus-hub";
const REPO_NAME = "divynci";
const BRANCH = "master";

async function readGitHubFile(path: string, token?: string) {
  const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${path}?ref=${BRANCH}`;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "divynci-app",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, { headers, cache: "no-store" });
  if (!res.ok) {
    return { data: [], sha: null };
  }
  const json = await res.json();
  const content = Buffer.from(json.content, "base64").toString("utf-8");
  try {
    return { data: JSON.parse(content), sha: json.sha as string };
  } catch {
    return { data: [], sha: json.sha as string };
  }
}

async function writeGitHubFile(
  path: string,
  newData: unknown,
  sha: string | null,
  message: string,
  token: string
) {
  const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${path}`;
  const encoded = Buffer.from(JSON.stringify(newData, null, 2) + "\n").toString(
    "base64"
  );

  const body: Record<string, unknown> = {
    message,
    content: encoded,
    branch: BRANCH,
  };
  if (sha) body.sha = sha;

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.v3+json",
      "Content-Type": "application/json",
      "User-Agent": "divynci-app",
    },
    body: JSON.stringify(body),
  });

  return res.ok;
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  try {
    const [pb, sv, st] = await Promise.all([
      readGitHubFile("data/prebookings.json", token),
      readGitHubFile("data/surveys.json", token),
      readGitHubFile("data/settings.json", token),
    ]);
    return NextResponse.json({
      prebookings: Array.isArray(pb.data) ? pb.data : [],
      surveys: Array.isArray(sv.data) ? sv.data : [],
      settings:
        st.data && typeof st.data === "object" && !Array.isArray(st.data)
          ? st.data
          : { auditVisible: true },
    });
  } catch {
    return NextResponse.json({
      prebookings: [],
      surveys: [],
      settings: { auditVisible: true },
    });
  }
}

export async function POST(req: NextRequest) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    return NextResponse.json(
      { savedToGit: false, error: "GITHUB_TOKEN not configured on server." },
      { status: 200 }
    );
  }

  try {
    const { type, record } = await req.json();

    if (type === "settings") {
      const { sha } = await readGitHubFile("data/settings.json", token);
      const ok = await writeGitHubFile(
        "data/settings.json",
        record,
        sha,
        `settings: update auditVisible=${record?.auditVisible}`,
        token
      );
      return NextResponse.json({ savedToGit: ok });
    }

    const path =
      type === "prebooking" ? "data/prebookings.json" : "data/surveys.json";

    const { data, sha } = await readGitHubFile(path, token);
    const updated = [record, ...(Array.isArray(data) ? data : [])];

    const ok = await writeGitHubFile(
      path,
      updated,
      sha,
      `data: add ${type} submission`,
      token
    );

    return NextResponse.json({ savedToGit: ok });
  } catch {
    return NextResponse.json({ savedToGit: false }, { status: 500 });
  }
}
