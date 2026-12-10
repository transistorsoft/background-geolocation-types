/**
 * Options for {@link BackgroundGeolocation.getCurrentPosition}.
 *
 * All fields are optional. The SDK always requests location from the native
 * API at maximum accuracy ({@link DesiredAccuracy.High}), regardless of the
 * `desiredAccuracy` threshold set here.
 *
 * The call returns at once a location that meets both `desiredAccuracy` and
 * `maximumAge`. Otherwise it collects up to `samples` new locations and
 * returns the best of them. A location the device fixed before the call, such
 * as the last known location the OS often delivers first, is never one of
 * those samples. By default (`allowStale: true`) the call still returns such a
 * location at the `timeout`, whatever its age, when no new one arrived.
 *
 * @example
 * ```ts
 * const location = await BackgroundGeolocation.getCurrentPosition({
 *   timeout: 30,          // seconds to wait for new locations
 *   maximumAge: 5000,     // return at once a location ≤ 5000 ms old...
 *   desiredAccuracy: 10,  // ...that is accurate to 10 m or better
 *   samples: 3,           // otherwise sample up to 3 new locations, return the best
 *   extras: {
 *     route_id: 123
 *   }
 * });
 * ```
 *
 * @category Primary API
 */
export interface CurrentPositionRequest {
  /**
   * Number of new locations to collect before returning the most accurate of
   * them. Default `3`. Only the returned location is persisted.
   *
   * A location the device fixed before the call is not a sample, even when the
   * OS delivers it as a new one: the last known location, often seconds or
   * minutes old, typically arrives first. When fewer than `samples` new
   * locations arrive before the `timeout`, the call returns the best of those.
   *
   * ## Android
   *
   * With Approximate location only, the SDK collects a single sample. With
   * `allowStale: true` (the default), a location fixed before the call counts
   * as that sample.
   */
  samples?: number;

  /**
   * Accuracy threshold in meters. The SDK stops sampling as soon as it
   * receives a location with `accuracy ≤ desiredAccuracy` that is also no
   * older than `maximumAge`, and returns it immediately. With the default
   * `maximumAge` of `0`, no location ends the call early: it collects all its
   * `samples`. Otherwise `desiredAccuracy` is a target: the call returns the
   * best location it has even when that misses it. Defaults to
   * {@link GeoConfig.stationaryRadius}.
   *
   * ## Note
   *
   * This value is a **stopping threshold**, not a hardware accuracy setting.
   * The SDK always requests locations at {@link DesiredAccuracy.High} from
   * the native API regardless of this value.
   */
  desiredAccuracy?: number;

  /**
   * Maximum time in **seconds** to wait for new locations. Defaults to
   * {@link GeoConfig.locationTimeout} (`60`).
   *
   * At the timeout, the call returns the best new location it received. With
   * none, it returns the last known location, whatever its age, if the SDK
   * has one (unless `allowStale` is `false`): check the returned location's
   * `timestamp`. With nothing to return, the Promise rejects with a
   * {@link LocationError} (`408`).
   */
  timeout?: number;

  /**
   * Whether to persist the returned location to the SDK's SQLite database
   * and upload it to {@link HttpConfig.url}. Defaults to `true` when the
   * SDK is enabled; `false` when stopped.
   */
  persist?: boolean;

  /**
   * Age in **milliseconds** up to which a location ends the call at once.
   * Default `0`: the call always waits for new locations, which an iOS
   * Simulator with a fixed location never sends (see
   * {@link BackgroundGeolocation.getCurrentPosition}).
   *
   * A location no older than `maximumAge` that also meets `desiredAccuracy`
   * is returned immediately, whether the device fixed it before the call or
   * during it. Otherwise `maximumAge` is a target, not a limit: with
   * `allowStale: true` (the default), the call can still return an older
   * location at the `timeout`. Set `allowStale: false` to make it a limit.
   */
  maximumAge?: number;

  /**
   * Whether the call may return a location the device fixed before the call
   * that is older than `maximumAge`. Default `true`.
   *
   * - `true`: `maximumAge` and `desiredAccuracy` are targets. When no new
   *   location arrives before the `timeout`, the call returns the last known
   *   location, whatever its age, if the SDK has one. Check the returned
   *   location's `timestamp`.
   * - `false`: `maximumAge` is a limit. The call returns a location fixed
   *   before it only when that location is no older than `maximumAge` at the
   *   moment the call returns, and a new location at any age. With nothing it
   *   may return, it rejects with a timeout error (`408`). That limits what can
   *   come back; it does not promise that an older location is returned.
   *
   * `desiredAccuracy` stays a target either way: a new location is returned
   * even when it misses it.
   *
   * @example
   * ```ts
   * // Return no location fixed before the call that is over 10 seconds old.
   * const location = await BackgroundGeolocation.getCurrentPosition({
   *   maximumAge: 10000,
   *   allowStale: false,
   *   timeout: 30
   * });
   * ```
   */
  allowStale?: boolean;

  /**
   * Optional key-value metadata to attach to the returned location. Merged
   * with any configured {@link PersistenceConfig.extras} before persisting
   * or uploading to {@link HttpConfig.url}.
   */
  extras?: Record<string, any>;
}
