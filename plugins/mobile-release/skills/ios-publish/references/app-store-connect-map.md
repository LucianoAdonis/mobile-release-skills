# Where things live in App Store Connect

Open [App Store Connect](https://appstoreconnect.apple.com/) > Apps > the app.
Select the language before editing localized fields.

| Item | Location |
|---|---|
| Description, keywords, promotional text, support URL, What's New | Distribution > the editable version, selected localization |
| Screenshots and previews | Version page > App Previews and Screenshots > Media Manager |
| Name, subtitle, categories | App Information, selected localization |
| Age rating questionnaire | App Information > Age Rating |
| Privacy policy URL and the published data label | App Privacy (publish separately from saving) |
| Private reviewer contact, notes, demo account | Version page > App Review Information |
| Price and territories | Pricing and Availability |
| Build attached to the version | Version page > Build |
| Internal testers, What to Test | TestFlight > the build, Internal Testing group |
| Manual / automatic / phased release | Version page > App Store Version Release |
| API keys | Users and Access > Integrations |
| Agreements, tax, banking, DSA trader status | Business |

## Gotchas worth remembering

- Display-type enum names in the API can lag Apple's marketing device names.
  Check the size table before configuring a new device class.
- The asset upload API is three separate steps: reserve, upload the byte
  ranges, commit with a checksum. A crash between them leaves a reservation
  you can resume. See [uploading assets](https://developer.apple.com/documentation/appstoreconnectapi/uploading-assets-to-app-store-connect).
- Age-rating readback can use legacy enum aliases for a value Apple accepted
  under the current spelling. Compare meaning, not strings.
- Some PATCH requests save part of the fields before failing. Re-plan and
  re-read instead of assuming all-or-nothing.
