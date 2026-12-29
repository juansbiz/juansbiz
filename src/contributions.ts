export interface Contributions {
  /** What GitHub shows on the profile: "n contributions in the last year". */
  total: number;
  /** Oldest first, one entry per day, starting on a Sunday. */
  days: { date: string; count: number }[];
}

const QUERY = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

interface Answer {
  errors?: { message: string }[];
  data?: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
        };
      };
    } | null;
  };
}

export async function fetchContributions(login: string, token: string): Promise<Contributions> {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': `${login}/readme` },
    body: JSON.stringify({ query: QUERY, variables: { login } })
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return parse((await response.json()) as Answer);
}

export function parse(answer: Answer): Contributions {
  if (answer.errors?.length) throw new Error(answer.errors.map((e) => e.message).join('; '));
  const calendar = answer.data?.user?.contributionsCollection.contributionCalendar;
  if (!calendar) throw new Error('GitHub answered without a contribution calendar');
  return {
    total: calendar.totalContributions,
    days: calendar.weeks.flatMap((week) =>
      week.contributionDays.map(({ date, contributionCount }) => ({ date, count: contributionCount }))
    )
  };
}
