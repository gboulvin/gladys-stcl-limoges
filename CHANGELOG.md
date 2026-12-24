# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-15

### Added

- First version of the STCL Limoges integration, created from the Gladys JavaScript template.
- Stop device with the minutes before the next two departures, read from a SIRI Lite real-time feed (cloud, France only).
- `departure_soon` scene trigger, `get_next_departure` scene action and `next_departures` dashboard widget.
- `test_feed` configuration action; manifest texts and docs in English, French, German and Spanish.

### Changed

- Integration SDK updated to its latest version.

### Removed

- The template's demo devices, weather provider and example scene entries.

[Unreleased]: https://github.com/gboulvin/gladys-stcl-limoges/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-stcl-limoges/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-stcl-limoges/releases/tag/v1.1.0
