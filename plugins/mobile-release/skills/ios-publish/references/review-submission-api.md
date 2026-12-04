# Submitting for review through the App Store Connect API

Only after the owner's go-ahead for this exact app, version and build.

1. `GET /v1/apps/{appId}/reviewSubmissions` and inspect existing items. Reuse
   the intended draft submission. If another submission holds conflicting
   items, stop: do not cancel or replace someone else's submission.
2. If there is no draft, `POST /v1/reviewSubmissions` with the app
   relationship (and `platform: IOS`), then `POST /v1/reviewSubmissionItems`
   relating the submission and the `appStoreVersion`.
3. Re-read the items **with `include=appStoreVersion`**. Without it Apple names
   no version on the item, and a "this version only" check fails on a correct
   submission.
4. Adding the item moves the version from `PREPARE_FOR_SUBMISSION` to
   `READY_FOR_REVIEW`. A guard that still expects the first state will stop
   with the draft made and nothing sent.
5. `PATCH` the review submission with `attributes: { submitted: true }`.
6. Read back both the submission and the version. Record IDs, `submittedDate`,
   state, build and release type. `WAITING_FOR_REVIEW` confirms it is queued.
7. After a timeout, read before retrying any write.

On failure print only structural error codes. Do not dump raw responses: they
can carry reviewer contact details and signed URLs.

Official: [submit an app](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app),
[review submissions](https://developer.apple.com/documentation/appstoreconnectapi/review-submissions),
[submission items](https://developer.apple.com/documentation/appstoreconnectapi/review-submission-items),
[release options](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/select-an-app-store-version-release-option).
