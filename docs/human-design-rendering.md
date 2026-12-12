# Human Design v0.4: bodygraph geometry and report export

The SVG is now explicitly 500 × 675 units, with matching intrinsic width and height and `preserveAspectRatio="xMidYMid meet"`. The central centers translate 40 units, the Spleen remains fixed and the Solar Plexus translates 80 units. The Heart translates 44 units. Every center is moved rigidly with its gate positions; the existing channels are reconstructed from those positions. The existing gray borders and hexagonal markers remain unchanged.

The PDF rasterizer verifies the decoded SVG dimensions and fits it into a 337 × 438 point rectangle using a single scale for both axes. The Personality and summary columns shift to the right for clearance. The second PDF page is unchanged. All computation, Workspace data, privacy and dependencies remain unchanged.

Install over v0.3 with `python3 hd_v04/deploy.py` on the droplet. The installer verifies the expected source and served assets, rolls back its own writes on failure, and requires no new database migration, service restart or Git branch. Hard refresh Human Design after installation. The Node regression test checks geometry and aspect-ratio invariants; manually verify downloaded PDF page 1 in the live browser.
