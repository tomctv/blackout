# Blackout

A minimal browser extension that adds a dark theme to websites that don't have one.

Click the icon, flip the switch, and the current site turns dark. Blackout remembers your choice for each site.

The icon shows the state of the current tab: an outlined moon when Blackout is off, a purple moon with a star when it's on.

It works in Brave and other Chromium-based browsers, such as Chrome and Edge.

## Install

1. Download `blackout-vX.Y.Z.zip` from the [latest release](https://github.com/tomctv/blackout/releases/latest) and extract it.
2. Move the `blackout` folder somewhere permanent. The browser loads the extension from there, so don't delete or move it later.
3. Open `brave://extensions` (`chrome://extensions` in Chrome, `edge://extensions` in Edge).
4. Turn on **Developer mode**.
5. Click **Load unpacked** and select the `blackout` folder.
6. Reload any tabs that were already open.

## Update

Extensions installed this way don't update automatically.

1. Download and extract the new release.
2. Replace the contents of your `blackout` folder. Keep the folder in the same place, or your saved sites may be lost.
3. Click the reload icon on the Blackout card in `brave://extensions`, then reload your open tabs.

## How it works

Blackout inverts the colors of the page with a CSS filter, then inverts images and videos again so that they look natural.

Large areas that are already dark, such as headers, footers and selected items, are also inverted again. They stay dark, in a slightly lighter shade than the page, so that they still stand out.

A site is identified by its hostname, ignoring `www.`. Subdomains are separate sites: `mail.example.com` and `docs.example.com` have their own settings.

## Permissions and privacy

| Permission | Why it's needed |
| --- | --- |
| Access to all websites | Apply the dark theme on the sites you choose |
| `activeTab` | Show the current site in the popup |
| `storage` | Remember the sites where dark mode is on, and whether the browser theme is dark |

Blackout doesn't collect or send any data. Everything it saves stays in your browser.

## Known limitations

- Colors are approximate, and very saturated colors in images can look muted.
- Turning Blackout on for a site that is already dark makes it light.
- Small dark elements, such as buttons, turn light. So do dark areas that contain elements fixed to the window, because keeping them dark would break their position.
- CSS background images and embedded content, such as videos in iframes, may look inverted.
- Pages may briefly flash white while loading.
- Extensions can't run on browser pages or on the Chrome Web Store.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
