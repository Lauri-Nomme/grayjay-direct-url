# Grayjay Direct URL plugin

A small Grayjay source plugin that plays direct `http://` / `https://` links whose path ends in a common media file extension. It does not fetch metadata or media itself; it returns the URL as a playable source for Grayjay's player.

## Install in Grayjay

Open this link on the phone:

`grayjay://plugin/https://lauri-nomme.github.io/grayjay-direct-url/DirectUrlConfig.json`

Or in Grayjay go to **Sources → Add source** and enter:

`https://lauri-nomme.github.io/grayjay-direct-url/DirectUrlConfig.json`

## Priority

Grayjay has no per-plugin priority field; resolution checks enabled sources in the order shown under **Sources**. Keep **Direct URL** at the bottom of the enabled sources list so YouTube, PeerTube and other dedicated sources resolve their own URLs first. The plugin sets `enableInSearch`, `enableInHome` and `enableInShorts` to `false` so it does not add empty feeds.

## Supported URL endings

The extension is matched case-insensitively on the URL path, ignoring `?query` and `#fragment`.

- Video: `mp4`, `m4v`, `webm`, `mkv`, `mov`, `ts`, `m2ts`, `3gp`, `ogv`, `mpg`, `mpeg`, `avi`, `flv`, `wmv`
- Audio: `mp3`, `m4a`, `aac`, `flac`, `wav`, `ogg`, `oga`, `opus`, `weba`
- Streaming manifests: `m3u8` (HLS), `mpd` (DASH)

## Files

- `DirectUrlConfig.json` — Grayjay plugin configuration (signed).
- `DirectUrlScript.js` — plugin implementation.
- `icon.png` — plugin icon.

The script signature can be verified with the public key embedded in `DirectUrlConfig.json` (RSA/SHA-512). The private signing key stays outside the repository.

## Development check

The plugin was smoke-tested with Node against Grayjay's bundled `source.js` API definitions, covering matching, rejection of non-media URLs, video/audio/HLS/DASH descriptors, and `getHome()`.
