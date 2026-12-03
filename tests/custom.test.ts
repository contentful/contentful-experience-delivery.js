import { ContentfulExperienceDeliveryClient, ContentfulExperienceDeliveryEnvironment } from "../src/index.js";

const preview = ContentfulExperienceDeliveryEnvironment.Preview;
const options = { spaceId: "space", environmentId: "root-environment", token: "token" };

function recordRequests() {
    const requests: Request[] = [];
    const fetch: typeof globalThis.fetch = async (input, init) => {
        requests.push(new Request(input, init));
        return Response.json({});
    };
    return { fetch, requests };
}

it("selects the Destination environment per call for sitemap, path, and node requests", async () => {
    const { fetch, requests } = recordRequests();
    const client = new ContentfulExperienceDeliveryClient({ ...options, environment: preview, fetch });
    const destination = client.destination;
    const overrides = { extensions: { personalization: { profileId: "visitor" } } };
    expect(destination).not.toHaveProperty("preview");

    await Promise.all([
        destination.sitemap("dest").withRawResponse(),
        destination.sitemap("dest", { environment: "master", limit: 3 }),
        destination.resolveByPath("dest", { path: "/home", environment: "branch/a" }),
        destination.resolveByPathWithOverrides("dest", { path: "/home", ...overrides, environment: "staging" }),
        destination.resolveByNodeId("dest", "node", { environment: "qa", locale: "en-US" }),
        destination.resolveByNodeIdWithOverrides("dest", "node", { environment: "staging", ...overrides }),
    ]);
    const root = `${preview}/spaces/space`;
    const seen = await Promise.all(
        requests.map(async (request) => [request.method, request.url, request.body && (await request.json())]),
    );
    expect(seen).toHaveLength(6);
    expect(seen).toEqual(
        expect.arrayContaining([
            ["GET", `${root}/destinations/dest/sitemap`, null],
            ["GET", `${root}/environments/master/destinations/dest/sitemap?limit=3`, null],
            ["GET", `${root}/environments/branch%2Fa/destinations/dest/experiences?path=%2Fhome`, null],
            ["POST", `${root}/environments/staging/destinations/dest/experiences`, { path: "/home", ...overrides }],
            ["GET", `${root}/environments/qa/destinations/dest/nodes/node/experiences?locale=en-US`, null],
            ["POST", `${root}/environments/staging/destinations/dest/nodes/node/experiences`, overrides],
        ]),
    );
    expect(requests.every((request) => request.headers.get("authorization") === "Bearer token")).toBe(true);
});

it("allows only the effective preview host to send an environment-scoped request", async () => {
    const { fetch, requests } = recordRequests();
    const delivery = new ContentfulExperienceDeliveryClient({ ...options, fetch });
    const overridden = new ContentfulExperienceDeliveryClient({
        ...options,
        environment: preview,
        baseUrl: ContentfulExperienceDeliveryEnvironment.Default,
        fetch,
    });
    const request = { path: "/home", environment: "staging" };
    // @ts-expect-error An environment is unavailable on a published client, including non-literal requests.
    await expect(delivery.destination.resolveByPath("dest", request)).rejects.toThrow("requires a preview client");
    // @ts-expect-error baseUrl overrides the preview environment.
    await expect(overridden.destination.resolveByPathWithOverrides("dest", request)).rejects.toThrow(
        "requires a preview client",
    );
    expect(requests).toHaveLength(0);

    const previewFromSupplier = new ContentfulExperienceDeliveryClient({
        ...options,
        baseUrl: async (): Promise<typeof preview> => preview,
        fetch,
    });
    await previewFromSupplier.destination.resolveByPath("dest", request);
    await delivery.destination.sitemap("dest");
    await delivery.experience.get("id");
    expect(requests.map((request) => request.url)).toEqual([
        `${preview}/spaces/space/environments/staging/destinations/dest/experiences?path=%2Fhome`,
        "https://xdn.contentful.com/spaces/space/destinations/dest/sitemap",
        "https://xdn.contentful.com/spaces/space/environments/root-environment/experiences/id",
    ]);
});
