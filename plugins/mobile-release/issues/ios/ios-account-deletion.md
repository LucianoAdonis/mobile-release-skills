---
id: ios-account-deletion
title: Apps with accounts need in-app deletion, and Sign in with Apple revocation in the right order
platform: ios
stage: review
severity: blocker
checked: 2026-12-04
seen_in: []
---

## Symptom

Review asks for account deletion (guideline 5.1.1(v)), or deletion appears to work but leaves data or a revoked link behind.

## Cause

Deletion must be inside the app. Revoking the Sign in with Apple token before the server deletes lets a failed deletion leave Apple's side undone, and Apple's revocation notice can race the deletion.

## Fix

Add a delete page that stays up until the server answers and then says whether it worked. On the server: exchange the fresh code, delete the account data, then revoke at Apple, and only for the account that was deleted. Delete server data before deleting the auth provider's user, while you can still call the server.
