
const GITHUB_API = "https://api.github.com/graphql";

async function githubGraphQL(query, variables = {}) {
  const response = await fetch(GITHUB_API, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }

  const result = await response.json();

  if (result.errors?.length) {
    throw new Error(result.errors[0].message);
  }

  return result.data;
}

export async function GET() {
  try {
    const username = process.env.GITHUB_USERNAME;
    const token = process.env.GITHUB_TOKEN;

    if (!username || !token) {
      return Response.json(
        { error: "GitHub environment variables are missing." },
        { status: 500 }
      );
    }

    // Fetch account creation date and repository counts.
    const profileQuery = `
      query($username: String!) {
        user(login: $username) {
          createdAt
          publicRepos: repositories(
            ownerAffiliations: OWNER
            privacy: PUBLIC
            first: 1
          ) {
            totalCount
          }
          privateRepos: repositories(
            ownerAffiliations: OWNER
            privacy: PRIVATE
            first: 1
          ) {
            totalCount
          }
        }
      }
    `;

    const profileData = await githubGraphQL(profileQuery, { username });
    const user = profileData.user;

    if (!user) {
      return Response.json(
        { error: "GitHub user not found." },
        { status: 404 }
      );
    }

    const repositories =
      user.publicRepos.totalCount + user.privateRepos.totalCount;

    // GitHub limits a contribution collection to a one-year range.
    // Fetch each year separately and add the commit totals.
    const startYear = new Date(user.createdAt).getUTCFullYear();
    const currentYear = new Date().getUTCFullYear();

    const commitsQuery = `
      query($username: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $username) {
          contributionsCollection(from: $from, to: $to) {
            totalCommitContributions
          }
        }
      }
    `;

    let commits = 0;

    for (let year = startYear; year <= currentYear; year++) {
      const from = `${year}-01-01T00:00:00Z`;

      const to =
        year === currentYear
          ? new Date().toISOString()
          : `${year}-12-31T23:59:59Z`;

      const data = await githubGraphQL(commitsQuery, {
        username,
        from,
        to,
      });

      commits +=
        data.user.contributionsCollection.totalCommitContributions;
    }

    return Response.json(
      { repositories, commits },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (error) {
    console.error("GitHub Stats Error:", error);

    return Response.json(
      { error: "Unable to fetch GitHub statistics." },
      { status: 500 }
    );
  }
}
