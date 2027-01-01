# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `has:`, `not:`, `parent:` & `prev:` before a state read it on a child, negate it, or read it on the parent or the previous sibling.
- State variants: `au:`, `fot:`, `lot:`, `o:`, `oc:`, `po:`, `ps:`, `t:`, `ui:` & `uv:`.
- Pseudo-element variants: `ba::`, `dc::`, `fl::`, `fsb::` & `m::`.
- `@pcm:`, `@fc:` & `@p:` for contrast, forced colors & print.
- `@c:max-md:` and its siblings apply under a container width.
- `cn:` sets `container-name`, and `theme.containers` names containers to query.
- `theme.supports` names feature queries.

### Fixed

- A breakpoint of `100rem` or more comes after the narrower ones.
- `merge` resolves conflicts under a container query.

## [1.3.0]

### Added

- Spacing, sizing, insets, gaps, scroll margin & padding and translate take quarter steps, such as `p:1.5`.
- Color opacity takes any whole percent, such as `bg:white/7`.
- `valueOf`, `numberFor` & `nearestNumber` in `@stylecent/core` read a utility's scale.

### Changed

- In `@stylecent/core`, a utility on the spacing scale declares its numbers in `numbers`, and `values` holds its named values.

## [1.2.0]

### Added

- `no-old-classes` in `@stylecent/oxlint` reports a class with a renamed prefix, and `stylecent lint` warns about it.

### Changed

- `bin:` is `bi:`, `sbc:` is `sc:`, `sbg:` is `sg:`, `cests:` is `cess:` & `fgr:` is `f-g:`. The old names keep working.

## [1.1.0]

### Added

- `co:` sets `content`, so `b::co:e` & `a::co:e` render an empty pseudo-element.
- `adi:`, `afm:` & `aps:` set the animation direction, fill mode & play state.
- `tb:` sets `transition-behavior`.
- `cp:` sets `clip-path`, and `mi:`, `ms:`, `mp:`, `mre:`, `mo:`, `mc:`, `mco:` & `mm:` set the mask properties.
- `tsh:` sets `text-shadow` and `bbm:` sets `background-blend-mode`.
- `lc:`, `hy:`, `wsp:` & `tsi:` set the line clamp, hyphens, word spacing & tab size.
- `sbc:`, `sbg:` & `sbw:` set the scrollbar color, gutter & width.
- `con:`, `cv:` & `cis:` set `contain`, `content-visibility` & `contain-intrinsic-size`.
- `c:`, `cco:`, `cw:` & `bin:` set the columns, column count, column width & `break-inside`.
- `sw:` sets `stroke-width`.
- `ii:`, `iis:`, `iie:`, `ib:`, `ibs:` & `ibe:` set the logical insets.
- `smbs:`, `smbe:`, `spbs:` & `spbe:` set the block sides of the scroll margin & padding.
- `per:`, `tst:` & `bv:` set `perspective`, `transform-style` & `backface-visibility`.
- `tr:px`, `ttx:px` and `tty:px` translate by one pixel.

### Fixed

- `nc:` is replaced by `nco:` and `nce:`, which emit `:nth-child(odd)` and `:nth-child(even)`.
- `merge` drops a physical edge that a later shorthand covers, so `pt:2 p:4` returns `p:4`.
- `tdu:0`, `td:0`, `adu:0`, `ad:0` & `ro:0` keep their unit, so they apply.
- `auto` is no longer a value for padding, maximum sizes & scroll margin, where CSS has none.
- `@stylecent/nitro` requires `zod` 4.6.6, which fixes a memory exhaustion advisory.
- The `@stylecent/core` & `@stylecent/nitro` READMEs link to `stylecentcss`.
- A side is written after its axis & its shorthand, so `px:3 pl:10` pads the left by 10.
- `merge` drops a side that a later axis covers, so `pl:2 px:4` returns `px:4`.

## [1.0.1]

### Fixed

- Package links point at `stylecent/stylecentcss.com`.

## [1.0.0]

### Added

- The first release: `stylecentcss`, `@stylecent/core`, `@stylecent/nitro`, `@stylecent/postcss`, `@stylecent/vite` & `@stylecent/oxlint`.
