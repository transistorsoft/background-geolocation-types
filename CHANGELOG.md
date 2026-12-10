# CHANGELOG

## 5.5.0 &mdash; 2026-12-10
* [Added] `CurrentPositionRequest.allowStale` (default `true`). With `allowStale: false`, `getCurrentPosition()` returns a location the device fixed before the call only when it is no older than `maximumAge` when the call returns, and a new location at any age; with nothing it may return, it rejects with a timeout error (`408`). With the default, the call returns the last known location at the `timeout`, whatever its age, when no new location arrived (react-native-background-geolocation #2683) (WO-224)
* [Docs] `getCurrentPosition()` and `CurrentPositionRequest` say how the location is chosen. `maximumAge` is the age up to which a location ends the call at once, and a limit only with `allowStale: false`: it said the call accepts a location "if it is no older than" it, but by default the call can return an older one at the `timeout`. `timeout` says what the call returns then. `samples` says that a location fixed before the call is not a sample. `desiredAccuracy` ends the call early only together with `maximumAge`, so never with the default `maximumAge` of `0`. On iOS, an error from iOS during the call ends it 5 seconds later if no location follows. On the iOS Simulator, a fixed location sends no new locations, so a call with the default `maximumAge` of `0` waits out its whole `timeout` (WO-224)

## 5.4.0 &mdash; 2026-12-09
* [Changed] The package ships an ES module build (`dist/esm/`) beside the CommonJS one. Bundlers that load ES modules (Angular, Vite, webpack, Metro with package exports) now take it, so Angular no longer warns that `@transistorsoft/background-geolocation-types` "is not ESM" on every build. `require()` and every other resolution get the same CommonJS file as before, and the exports are unchanged.
* [Docs] `activity.stopDetectionDelay` (iOS) is in milliseconds, which its documentation didn't say. Before version 5 it was in minutes. Multiply an older value by 60000: `2` (minutes) becomes `120000` (react-native-background-geolocation #2691) (WO-210)

## 5.3.9 &mdash; 2026-10-15
* [Docs] `removeGeofences` says what each form removes: with no argument, every geofence; with a list of identifiers, the geofences it names; with an empty list, none. An empty list used to remove every geofence in every SDK; it removes none from each SDK's next release. The `removeGeofences` row of the response-RPC table in `HttpConfig` says the same of `["removeGeofences"]` and `["removeGeofences", []]`. (WO-055)
* [Docs] `LocationFilter.trackingAccuracyThreshold` and `odometerAccuracyThreshold` say what `0` means: no accuracy limit, so no location is discarded or ignored for its accuracy. The valid range has always included `0` without saying so. (WO-110)

## 5.3.8 &mdash; 2026-09-27
* [Fixed] Declare `GeoConfig.locationTimeout`, the time in seconds `getCurrentPosition()` waits for a location when the call passes no `timeout` of its own (default `60`). Every SDK has always read it, but `ready({geolocation: {locationTimeout: 30}})` failed to compile (*TS2353*). `CurrentPositionRequest.timeout` also said its default was `30` seconds; it is `locationTimeout`, `60` unless you change it. (WO-072)
* [Docs] `Location.age` is in seconds, with millisecond precision (e.g. `1.234`), not milliseconds as documented. Every SDK has reported seconds since version 5; before that it was an integer number of milliseconds. Code that compares `age` against a millisecond value, carried over from version 4, should divide that value by 1000. (WO-065)

## 5.3.7 &mdash; 2026-09-27
* [Fixed] `Coords.floor` is typed `number | null`. iOS has always sent `null` when it reports no floor, which is almost always, and Android never sends the key. Code that tested `floor !== undefined` let that `null` through and read it as floor 0; test `floor != null` instead. Under `strictNullChecks`, assigning `floor` to a `number | undefined` now fails to compile (*TS2322*), which exposes that case. (WO-067)
* [Docs] `TransistorAuthorizationService`: `findOrCreate(orgName, username, url?)` and `destroy(url?)` name their default, `https://tracker.transistorsoft.com`, with its scheme, and the examples use https. They passed `http://`, which Android 9+ and iOS refuse unless the app allows cleartext traffic or arbitrary loads. (WO-063)

## 5.3.6 &mdash; 2026-09-26
* [Docs] Three `GeoConfig` defaults now match what the SDK ships. `geofenceModeHighAccuracy` defaults to `false`, not `true`. The `filter` table gives `odometerAccuracyThreshold` a default of `20`, not `100`; it also calls `trackingAccuracyThreshold` a maximum, not a minimum, and says time fields are in seconds, not milliseconds. `stopAfterElapsedMinutes` now states the value each OS reports, `-1` on iOS and `0` on Android; any value of `0` or less disables it. (WO-058)
* [Changed] Releases are built and published by GitHub Actions with npm provenance, so each version records the commit and workflow that built it (verify with `npm audit signatures`). The package's `repository` field now points at this repository.

## 5.3.5 &mdash; 2026-09-25
* [Fixed] Remove `GeoConfig.stopOnStationary` and `GeoConfig.disableStopDetection`. No SDK has ever read either key under `geolocation` — iOS logs *"received undefined key"* and Android skips it — so `ready({geolocation: {stopOnStationary: true}})` did nothing. Both settings live on `ActivityConfig`: pass `activity: {stopOnStationary: true}` and `activity: {disableStopDetection: true}`. An object literal that still passes them under `geolocation` now fails to compile (*TS2353*), which exposes a setting that never took effect. A `geolocation` block built in a variable or with a spread may still compile, so search your code for either key under `geolocation`. (WO-049)
* [Fixed] `State` no longer declares `reset` or `transistorAuthorizationToken`. Both are `ready()` / `setConfig()` inputs that no SDK reports back: `reset` is a one-shot directive, and the token is expanded into `http.url` and `authorization` before it reaches the native SDK. `State` is still assignable to `Config`, so `setConfig(state)` still compiles. (WO-049)
* [Fixed] `Location.geofence` is a new `GeofenceTrigger` — `{identifier, action, timestamp, extras?}`, the summary every SDK sends — not a `GeofenceEvent`. It never carried a `location` or a `Geofence` record: `location.geofence.location` was always `undefined`, and now fails to compile. `GeofenceTrigger` matches the Swift and Kotlin `LocationEvent.GeofenceTrigger`, and the HTTP schema now shows `geofence.timestamp`. (WO-049)
* [Docs] `NotificationConfig.layout`: your own elements may use any `android:id`. Only the special elements (`applicationName`, `notificationTitle`, `notificationText`, `notificationSmallIcon`, `notificationLargeIcon`) have fixed ids; the documentation said every id needed a `notification` prefix. The last example now fills an element the sample layout has.

## 5.3.4 &mdash; 2026-09-24
* [Fixed] Add `Event.NotificationAction` (`'notificationaction'`). React Native 5.0.0 and later subscribe `onNotificationAction()` through this key, and without it the call threw *"BackgroundGeolocation#on must be provided a {String} event as 1st argument."* This affects every React Native 5.x release, and each depends on this package with a caret range, so updating this package fixes an installed app without a React Native upgrade: `npm update @transistorsoft/background-geolocation-types`.
* [Fixed] `HeadlessEvent.name` includes `'locationerror'`, which Android delivers to a headless task. It also includes `'notificationaction'` through the key above. A `case` on either name in a strictly typed headless task failed to compile with *TS2678*.
* [Deprecated] `Event.Notification` (`'notification'`) — no SDK has ever emitted it. Use `Event.NotificationAction`.

## 5.3.3 &mdash; 2026-09-23
* [Fixed] `startSchedule()` and `stopSchedule()` declare `Promise<State>`, the value every SDK has always resolved — React Native, Capacitor and Flutter on both platforms, Cordova on iOS — and the one the `startSchedule` example three lines above the declaration already read. `Promise<void>` first appeared in 5.0.0 and matched no SDK. Nothing needs changing unless your code assigned the awaited value; the `stopSchedule` example now reads `state.enabled` from the resolution instead of a second `getState()`. (WO-036)
* [Fixed] `reset()` declares its `Config` optional, matching the documented example and every SDK — React Native, Cordova, Capacitor and Flutter all default it. TypeScript apps calling `BackgroundGeolocation.reset()` failed to compile with *"Expected 1 arguments, but got 0"*.
* [Fixed] `destroyLocations()` and `destroyLocation()` declare `Promise<boolean>` — they resolve `true`, as React Native and Flutter always have and as the four geofence mutators already declare. `Promise<void>` matched only Capacitor and Cordova, which resolved nothing; both now resolve `true` as well, so every mutator answers the same way on every SDK. Nothing needs changing in your code. (WO-028)
* [Changed] `setOdometer()` and `resetOdometer()` declare `Promise<Location>` — the location the SDK records at the moment the odometer is set, which is what every SDK has always resolved and what the documented examples always named `location`; only the TypeScript line said `number`. While tracking is disabled no fix is acquired and the resolved `Location` is synthetic: the new odometer value, a timestamp and a `uuid`, with zeroed `coords` (documented on both methods). (WO-035)
* [Deprecated] `resetOdometer()` — an alias for `setOdometer(0)` in every SDK that has it; the Dart API never had it. (WO-035)
* [Deprecated] `setLogLevel()` — removed from the documentation. The log level is a configuration value like any other: `setConfig({logger: {logLevel}})` or `ready()`. The declaration stays for the one SDK that implements it. (WO-035)

## 5.3.2 &mdash; 2026-09-04
* [Fixed] Declare the `Permission` enum static on the `BackgroundGeolocation` interface. `Permission` shipped in 5.3.0 as a named export, but the class-static access path — `BackgroundGeolocation.Permission.Location`, which the SDKs document and which mirrors the other 15 enum statics — was missing from the interface, so it failed to compile with `TS2339: Property 'Permission' does not exist on type 'BackgroundGeolocation'`. (WO-007)

## 5.3.1 &mdash; 2026-09-04
* [Docs] `AuthorizationStatus.DeniedAlways` is reported by **both** platforms (WO-014): iOS motion denial is one-shot and immediately permanent — `requestPermission(Permission.Motion)` rejects with `DeniedAlways`, never plain `Denied`. Previously documented as Android-only, with iOS said to reject `Denied`. Cross-platform `status === AuthorizationStatus.DeniedAlways` is now the single route-to-Settings test.
* [Docs] The iOS motion rejection can also carry `Restricted` (system-wide Fitness Tracking is off or the hardware is absent — deliberately not remapped; not recoverable from the app's own Settings page) or `NotDetermined` (no dialog could be shown, e.g. the app was backgrounded).
* [Docs] The no-argument `requestPermission()` skips the motion step when `ActivityConfig.disableMotionActivityUpdates` is `true` — and, on iOS, when `NSMotionUsageDescription` is absent from `Info.plist`.

## 5.3.0 &mdash; 2026-08-31
* Add `Permission` enum (`Permission.Location` / `Permission.Motion`) and an optional parameter to `requestPermission(permission?)` — request location and motion separately, each independently awaitable, instead of the all-at-once dialog storm. The no-argument form is unchanged (backward compatible). (WO-007)
* Add `AuthorizationStatus.DeniedAlways` (5) — the motion permission was permanently denied on Android (two user denials); only the device's app-settings screen can restore it. iOS reports plain `Denied`, where denial is always permanent. (WO-007)
* Rewrite the `requestPermission` documentation: the per-permission contract, the serialized-dialog guarantee, and the platform-specific denial semantics.

## 5.2.2 &mdash; 2026-07-23
* Document `insertLocation` and correct its contract. The method is now public (previously `@hidden`), accepts the new `LocationInput` type, and resolves with the inserted record's `uuid` — `Promise<string>` (previously `Promise<Location>`, which no platform ever returned). An explicit `insertLocation` always writes to the database, bypassing `PersistenceConfig.persistMode`.
* Add `LocationInput` type — the record accepted by `insertLocation`. Only `coords.latitude` and `coords.longitude` are required; `timestamp` and `uuid` are optional (a missing `timestamp` defaults to the current time), and any additional fields are stored verbatim.

## 5.2.1 &mdash; 2026-07-12
* Add `getLocations(query?: LocationQuery)` — pass an optional query to page through a large locations table by `limit` / `offset` / `page` (0-indexed sugar over `offset`) and sort `order`, instead of materialising every record in a single call. The no-arg `getLocations()` is unchanged (backward compatible).
* Add `LocationQuery` type (`limit`, `offset`, `page`, `order`) — distinct from the log-query `SQLQuery`.

## 5.2.0 &mdash; 2026-06-22
* Add `onLocationFilter` event — fires when the tracking location-filter **rejects** a location. Adds `LocationFilterEvent` (`location`, `reason`, `accuracy`, `trackingAccuracyThreshold`) and the `LocationFilterReason` enum (`low-accuracy` | `implied-speed` | `outlier-capped`); registered via `BackgroundGeolocation.onLocationFilter(callback)`.
* Document `LocationFilter` policy scope — which fields the `policy` governs versus the policy-independent fields (eg `trackingAccuracyThreshold` rejects under *every* policy, including `PassThrough`).
* Fix `LocationFilterPolicy` documented default — `Conservative` (was incorrectly `Adjust`).

## 5.1.2 &mdash; 2026-06-11
* Add `LocationFilter.odometerPolicy`

## 5.1.1 &mdash; 2026-04-10
* Widen `Location.timestamp` type to `string | number` to reflect `timestampFormat` setting.
* Add `Location.recorded_at` (`string | number`).

## 5.1.0 &mdash; 2026-04-09
* Add `PersistenceConfig.timestampFormat` [`iso` (default) | `epoch` (unix epoch)].

## 5.0.2 &mdash; 2026-02-10
* Fix bugs in example blocks.
* Annotate all example blocks with `@example` tag.

## 5.0.1 &mdash; 2026-01-19
* Add `playSound` method

## 5.0.0 &mdash; 2025-11-01
* Initial release

