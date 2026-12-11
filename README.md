# guyrandomjust portfolio

A static portfolio for Talonà Archives, Wikilecta, Asterion Wiki, and other public projects. GitHub Pages publishes the repository root on the main branch. The site has no production build step, package manager, runtime libraries, or backend.

## Preview locally

Run the following from the repository root, then visit http://127.0.0.1:8765/.

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Use an HTTP server so browsers can load the project viewer module. The project screenshots are captures of the real public interfaces. Manrope is self-hosted under the license in assets/fonts.

The project viewer uses CSS perspective and loads its module when the section approaches the viewport. With JavaScript disabled, project links and screenshots remain available as a static list. The Discord control copies the published username on HTTPS or localhost and selects the username for manual copying if clipboard access is denied.
