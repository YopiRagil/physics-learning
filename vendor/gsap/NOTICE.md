# GSAP (vendored)

- File: `gsap.min.js`, GSAP core 3.15.1 (UMD build, `dist/gsap.min.js` from the official `gsap` npm package)
- Source: npm registry tarball `gsap-3.15.1.tgz`, sha512 verified against the registry's `dist.integrity`
  (`sha512-63yjWRFWj3QRP1UOuD8kcidCcy3nxb1mMRpwHr/xJRvPfm9GtWOXFAYUiL0ro1fgPq2nY53LR+98pAgy9BumBg==`)
- License: GSAP "Standard No Charge" license (custom, not open source). The copyright and license notice at the top of
  `gsap.min.js` must stay intact. The full terms are published at gsap.com/standard-license.
- The npm package contains no separate license file, so none is included here.

Summary (our own words, not the license text; read the license itself for the exact terms): as of the 30 April 2025
license, GSAP including its plugins may be used in commercial projects at no charge. Use in tools that let people
build visual animations without code and that compete with Webflow's visual animation builder is not allowed.
Physic is not such a tool. Questions about the exact terms go to the Farmacare legal team if Physic is ever used
outside a lab setting.

Only the core file is used. Update by replacing `gsap.min.js` with another verified release, then bump
`CACHE_VERSION` in `sw.js`.
