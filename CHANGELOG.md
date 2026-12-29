# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `co:` sets `content`, so `b::co:e` & `a::co:e` render an empty pseudo-element.
- `tr:px`, `ttx:px` and `tty:px` translate by one pixel.

### Fixed

- `nc:` is replaced by `nco:` and `nce:`, which emit `:nth-child(odd)` and `:nth-child(even)`.
- `merge` drops a physical edge that a later shorthand covers, so `pt:2 p:4` returns `p:4`.
- `tdu:0`, `td:0`, `adu:0`, `ad:0` & `ro:0` keep their unit, so they apply.
- `auto` is no longer a value for padding, maximum sizes & scroll margin, where CSS has none.
- `@stylecent/nitro` requires `zod` 4.6.6, which fixes a memory exhaustion advisory.
- The `@stylecent/core` & `@stylecent/nitro` READMEs link to `stylecentcss`.

## [1.0.1]

### Fixed

- Package links point at `stylecent/stylecentcss.com`.

## [1.0.0]

### Added

- The first release: `stylecentcss`, `@stylecent/core`, `@stylecent/nitro`, `@stylecent/postcss`, `@stylecent/vite` & `@stylecent/oxlint`.
