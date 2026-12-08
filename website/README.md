# Ghazali Khazana public website
`home.html` is the homepage served by the independent `ghazali-website` Worker on the apex and www domains. It is not the application entry point (`app/app.html`) or the install page on the app origin (`app/index.html`).

To release this page, update only the `/index.html` entry in the Worker’s existing pages module. Preserve the other page entries, routing module and APP binding. A deployment of `ghazali-herbs` alone does not update the official public homepage. After releasing, verify the apex and www page, the research and library pages, and the app link.
