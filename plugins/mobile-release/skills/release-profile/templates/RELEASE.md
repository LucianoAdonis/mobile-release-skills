# Release profile: APP_NAME

Facts only. Steps live in the `mobile-release` plugin. Never paste a secret
here; record where it lives.

## Identity

| Field | iOS | Android |
|---|---|---|
| Store app ID | TODO(owner) | none (Play uses the package name) |
| Bundle ID / applicationId | TODO | TODO |
| Extension / watch / widget IDs | none | none |
| Team ID / developer account | TODO | TODO |
| Account type | Individual / Organization | Personal / Organization |
| Supported devices | iPhone / iPad / Watch | Phone / Tablet / Wear |
| Min OS | TODO | minSdk TODO |
| Target | Xcode / SDK TODO | targetSdk TODO |

## Signing

| | iOS | Android |
|---|---|---|
| Method | Automatic / manual profiles | Play App Signing (upload key) |
| Where the key lives | `AuthKey_XXXX.p8` at TODO (ignored) | upload keystore at TODO (ignored) |
| CI secret names | TODO | TODO |
| Who can rotate it | TODO(owner) | TODO(owner) |

## Release defaults

- Release type: manual / automatic after approval / staged rollout %
- Territories / countries: TODO
- Price: free / paid / in-app purchases
- Listing languages: TODO
- Public support URL: TODO
- Privacy policy URL: TODO
- Review contact: kept at TODO (ignored file), not in this repo

## Testing

- iOS internal TestFlight group: TODO
- Play track used for testers: internal / closed (`TODO track name`)
- Device checks that simulators do not close: TODO

## Commands

- Build: TODO
- Test: TODO
- Archive / bundle: TODO
- Upload: TODO

## History

| Version | Build | Stage reached | Date | Folder |
|---|---|---|---|---|
| | | | | |
