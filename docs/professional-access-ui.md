# Live pharmacopoeia access presentation

`backend/professional-access-ui.mjs` transforms the independent-account gate for the live pharmacopoeia page. It leaves the book shell hidden and inert until the existing API returns approved. The deployed change is the resulting `app/mufrad-aza/index.html` static asset, generated from the production-matching app tree at `d727a2c`. The other 41 static assets, Worker code, Worker-first API paths, and account/database bindings did not change.

To regenerate, pass the unmodified production-matching HTML to `modernizeProfessionalAccess(source)` and write its output to the pharmacopoeia index. Run `node --test tools/professional-access-ui.test.mjs` before releasing.
