import { ContentfulViewDeliveryClient as FernClient } from "./Client.js";
import type { Supplier } from "./core/index.js";
import { DestinationRequests } from "./DestinationRequests.js";
import type { ContentfulViewDeliveryEnvironment } from "./environments.js";

type PreviewUrl = typeof ContentfulViewDeliveryEnvironment.Preview;
type PreviewHost = Supplier<PreviewUrl | `${PreviewUrl}/`>;
type PreviewOptions = { baseUrl: PreviewHost } | { baseUrl?: undefined; environment: PreviewHost };
type RequestEnvironment<Options> = [Options] extends [PreviewOptions] ? string : never;

// Inherit the generated resources and passthrough fetch. Expose both Destination routes through one method.
const ClientBase: new (options: FernClient.Options) => Omit<FernClient, "destination"> = FernClient;

export declare namespace ContentfulViewDeliveryClient {
    export type Options = FernClient.Options;
    export type RequestOptions = FernClient.RequestOptions;
}

export class ContentfulViewDeliveryClient<
    const Options extends FernClient.Options = FernClient.Options,
> extends ClientBase {
    private readonly destinations: DestinationRequests<RequestEnvironment<Options>>;

    constructor(options: Options) {
        super(options);
        this.destinations = new DestinationRequests({ ...options });
    }

    /** Destination requests always ignore the constructor's environmentId. */
    public get destination(): DestinationRequests<RequestEnvironment<Options>> {
        return this.destinations;
    }
}
