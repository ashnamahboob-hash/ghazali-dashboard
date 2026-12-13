# Owner OAuth path

Existing admin Worker secrets: GSC_OAUTH_CLIENT_ID and GSC_OAUTH_CLIENT_SECRET.
Google Auth Platform Web application redirect URI:
https://admin.ghazalikhazana.com/v1/admin/google-search/callback

Run site-search-oauth.sql first; state expires after 10 minutes and is bound to the owner browser session. The refresh token is encrypted at rest with an independently derived AES-GCM key from the existing admin secret. Dashboard authorizes only webmasters.readonly and verifies ghazalikhazana.com is visible before saving. The user can disconnect on /v1/admin/google-search/connect; this removes the local grant and attempts Google token revocation. Never paste secrets into chat. Google Auth Platform Testing can expire refresh tokens after seven days; do not present it as a durable production grant until the user's approved production setup is in place.
