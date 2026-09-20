# EnableOS Agent

> **This is a modified copy of the BrowserOS agent extension.**
> Upstream project: **BrowserOS** — <https://github.com/browseros-ai/BrowserOS>
> Upstream copyright: BrowserOS contributors. Licensed under **AGPL-3.0**.
> EnableOS modified this code starting 2025-10-26. See
> [`../README.md#changes-from-upstream`](../README.md#changes-from-upstream)
> for what was changed, and [`LICENSE`](LICENSE) for the license text.

The agent core in `src/lib/` — `agent/`, `tools/`, `teach-mode/`, `execution/`,
`llm/`, `mcp/`, `pubsub/`, `services/` — is upstream BrowserOS code and is
carried here essentially unmodified. EnableOS's own additions live mainly in
`src/sidepanel/`, `src/onboarding/`, `src/newtab/`, `src/styles/` and
`public/vapi-call.*`.

`CLA.md`, `CONTRIBUTING.md`, `.github/workflows/cla.yml`, `signatures/` and
`docs/` are also upstream files, and still refer to the BrowserOS project and
its contributor agreement. They apply to BrowserOS, not to this fork.

## Contributing

For information on how to contribute to this project and set up your
development environment, please refer to the [CONTRIBUTING.md](./CONTRIBUTING.md)
file — noting that it is upstream's guide and still points at upstream's
repository and build setup.

## License

GNU Affero General Public License v3.0 (AGPL-3.0), inherited from upstream.
See [LICENSE](LICENSE). Note that `package.json` declares `"license": "MIT"`;
that field is upstream's and is inconsistent with the AGPL-3.0 LICENSE file
that upstream ships. AGPL-3.0 governs.
