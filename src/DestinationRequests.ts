import type * as Api from "./api/index.js";
import { DestinationClient } from "./api/resources/destination/client/Client.js";
import { PreviewClient } from "./api/resources/destination/resources/preview/client/Client.js";
import type { BaseClientOptions, BaseRequestOptions } from "./BaseClient.js";
import { Supplier } from "./core/index.js";
import { ContentfulViewDeliveryEnvironment } from "./environments.js";

type DestinationRequest<Request, Environment> = Request & {
    /** Preview only. Omit to use master, or pass an environment ID for this request. */
    environment?: Environment;
};

export class DestinationRequests<Environment extends string> {
    private readonly short: DestinationClient;

    constructor(private readonly options: BaseClientOptions) {
        this.short = new DestinationClient(options);
    }

    private routes(environment?: string): DestinationClient | PreviewClient {
        if (environment === undefined) {
            return this.short;
        }
        if (
            typeof environment !== "string" ||
            environment.length === 0 ||
            environment === "." ||
            environment === ".."
        ) {
            throw new TypeError("Expected a non-empty Destination environment ID that is a URL path segment.");
        }
        // Resolve the effective host once per request, including async suppliers and baseUrl overrides.
        const baseUrl = async () => {
            const url = (await Supplier.get(this.options.baseUrl)) ?? (await Supplier.get(this.options.environment));
            if (!url || new URL(url).origin !== ContentfulViewDeliveryEnvironment.Preview) {
                throw new TypeError("A Destination request with an environment requires a preview client.");
            }
            return url;
        };
        return new PreviewClient({ ...this.options, environmentId: environment, baseUrl });
    }

    public sitemap(
        destinationId: string,
        { environment, ...request }: DestinationRequest<Api.SitemapDestinationRequest, Environment> = {},
        requestOptions?: BaseRequestOptions,
    ): ReturnType<DestinationClient["sitemap"]> {
        return this.routes(environment).sitemap(destinationId, request, requestOptions);
    }

    public resolveByNodeId(
        destinationId: string,
        nodeId: string,
        { environment, ...request }: DestinationRequest<Api.ResolveByNodeIdDestinationRequest, Environment> = {},
        requestOptions?: BaseRequestOptions,
    ): ReturnType<DestinationClient["resolveByNodeId"]> {
        return this.routes(environment).resolveByNodeId(destinationId, nodeId, request, requestOptions);
    }

    public resolveByNodeIdWithOverrides(
        destinationId: string,
        nodeId: string,
        { environment, ...request }: DestinationRequest<Api.DestinationExperiencesByNodeRequest, Environment> = {},
        requestOptions?: BaseRequestOptions,
    ): ReturnType<DestinationClient["resolveByNodeIdWithOverrides"]> {
        return this.routes(environment).resolveByNodeIdWithOverrides(destinationId, nodeId, request, requestOptions);
    }

    public resolveByPath(
        destinationId: string,
        { environment, ...request }: DestinationRequest<Api.ResolveByPathDestinationRequest, Environment>,
        requestOptions?: BaseRequestOptions,
    ): ReturnType<DestinationClient["resolveByPath"]> {
        return this.routes(environment).resolveByPath(destinationId, request, requestOptions);
    }

    public resolveByPathWithOverrides(
        destinationId: string,
        { environment, ...request }: DestinationRequest<Api.DestinationExperiencesByPathRequest, Environment>,
        requestOptions?: BaseRequestOptions,
    ): ReturnType<DestinationClient["resolveByPathWithOverrides"]> {
        return this.routes(environment).resolveByPathWithOverrides(destinationId, request, requestOptions);
    }
}
