export * as ContentfulExperienceDelivery from "./api/index.js";
// Compatibility exports for existing consumers.
export * as ContentfulViewDelivery from "./api/index.js";
export type { BaseClientOptions, BaseRequestOptions } from "./BaseClient.js";
export {
    ContentfulViewDeliveryClient as ContentfulExperienceDeliveryClient,
    ContentfulViewDeliveryClient,
} from "./Client.js";
export {
    ContentfulViewDeliveryEnvironment as ContentfulExperienceDeliveryEnvironment,
    ContentfulViewDeliveryEnvironment,
} from "./environments.js";
export {
    ContentfulViewDeliveryError as ContentfulExperienceDeliveryError,
    ContentfulViewDeliveryError,
    ContentfulViewDeliveryTimeoutError as ContentfulExperienceDeliveryTimeoutError,
    ContentfulViewDeliveryTimeoutError,
} from "./errors/index.js";
export * from "./exports.js";
